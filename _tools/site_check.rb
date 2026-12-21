require "addressable/uri"
require "nokogiri"
require "pathname"

class SiteCheck
  def initialize(site)
    @site = site
    @baseurl = site.config["baseurl"].to_s.chomp("/")
    @files = {}
    @pages = {}
    site.each_site_file do |item|
      file = Pathname(item.destination(site.dest)).relative_path_from(Pathname(site.dest))
      if @files.key?(file)
        raise "#{file}: both #{@files[file].relative_path} and #{item.relative_path} write here"
      end
      @files[file] = item
      next unless file.extname == ".html" && item.respond_to?(:output)

      @pages[file] = Nokogiri::HTML5.parse(item.output)
    end
  end

  def run(offline:)
    check_requests
    check_writing
    check_study
    @pages.each do |file, page|
      raise "#{file}: expected one main heading" unless page.css("main h1").size == 1

      check_policy(file, page)
      page.css("[href], [src]").each { |node| check_link(file, node, offline) }
      next unless offline

      # 'self' doesn't reliably match file:// URLs, and the offline homepage inlines its scripts.
      page.at_css('meta[http-equiv="Content-Security-Policy"]')&.remove
      inline_home_assets(page) if file.to_s == "index.html"
      @files[file].output = page.to_html
    end
    puts "Checked #{@pages.size} HTML pages. Published posts: #{@site.posts.docs.size}."
  end

  private

  def check_requests
    categories = @site.pages.select { |p| p.data["layout"] == "category" }.to_h { |p| [File.dirname(p.path), p] }
    directory = @pages.fetch(Pathname("services/index.html"))
    listings = directory.css(".service-menu a").map { |link| link["href"] }.tally
    @pages.each do |file, html|
      page = @files[file]
      address = page.data["contact"]
      if page.data["layout"] == "offering"
        category = categories[File.dirname(page.path)]
        raise "#{page.path}: missing category index.html in the same folder" unless category

        %w[title headline description action kicker].each do |key|
          raise "#{page.path}: missing #{key}" if page.data[key].to_s.strip.empty?
        end
        url = @baseurl + page.url
        raise "#{page.path}: expected exactly one listing in the directory" unless listings[url] == 1

        address ||= category.data["contact"]
      elsif !html.at_css("#inquiry")
        next
      end
      recipient = html.at_css("#recipient")
      unless address.to_s.match?(/\A[^@\s?#]+@[^@\s?#]+\z/) && recipient&.text == address &&
             recipient["href"].to_s.start_with?("mailto:#{address}?subject=")
        raise "#{page.path}: check the contact address on the page or its category"
      end
      focus = page.data["focus"]
      options = html.css("#focus option").map(&:text)
      unless focus.is_a?(Array) && !focus.empty? && options[1, focus.size] == focus
        raise "#{page.path}: expected a nonempty focus list and matching request options"
      end
    end
  end

  def check_writing
    posts = @site.posts.docs.reverse
    urls = posts.map { |post| @baseurl + post.url }
    recent = urls.first(@site.config.fetch("recent_posts"))
    { "index.html" => recent, "writing/index.html" => urls }.each do |file, expected|
      links = @pages.fetch(Pathname(file)).css(".entries a").map { |a| a["href"] }
      raise "#{file}: writing links do not match published posts in date order" unless links == expected
    end

    feed = Nokogiri::XML(@files.fetch(Pathname("feed.xml")).output) { |config| config.strict.nonet }
    raise "feed.xml: expected an Atom feed" unless feed.root.name == "feed" && feed.root.namespace&.href == "http://www.w3.org/2005/Atom"

    ids = feed.xpath("/a:feed/a:entry/a:id", "a" => feed.root.namespace.href).map(&:text)
    expected = urls.first(@site.config.fetch("feed_posts")).map { |url| @site.config.fetch("url").chomp("/") + url }
    raise "feed.xml: entries do not match the newest published posts" unless ids == expected
  end

  def check_study
    data = @site.data.fetch("desperado")
    queen = data.fetch("queen")
    squares = @pages.fetch(Pathname("index.html")).css(".board button").to_h { |cell| [cell["value"], cell] }
    unless data["rows"].size == 8 && data["rows"].all? { |row| row.size == 8 } && squares.size == 64
      raise "_data/desperado.yml: expected an 8 by 8 board"
    end
    raise "_data/desperado.yml: invalid queen timing" unless queen["duration_ms"].is_a?(Integer) && queen["duration_ms"] >= 0

    start = squares[queen["from"]]
    finish = squares[queen["to"]]
    unless start && finish && queen["from"][1] == queen["to"][1] &&
           !start.at_css("svg") && finish.at_css('svg[data-piece="black queen"]')
      raise "_data/desperado.yml: expected a horizontal move from an empty square to the black queen"
    end
    destinations = data.fetch("moves").values.flatten
    unless destinations.uniq == destinations && data["results"].key?(queen["to"]) && (data["results"].keys - destinations).empty?
      raise "_data/desperado.yml: each destination needs one knight and each result must be playable"
    end
    data["moves"].each do |from, targets|
      raise "#{from}: expected a white knight" unless squares[from]&.at_css('svg[data-piece="white knight"]')
      targets.each do |to|
        raise "#{from} to #{to}: missing destination" unless squares[to] && squares[to]["data-from"] == from
      end
    end
  end

  # The Content-Security-Policy in the default layout only runs script files from this site.
  def check_policy(file, page)
    scripts = page.css("script:not([src])").select { |script| script["type"].to_s.strip.match?(/\A(module|.*(java|ecma)script)?\z/i) }
    handlers = page.xpath("//@*[starts-with(name(), 'on')]")
    urls = page.css("[href], [src]").select { |node| (node["href"] || node["src"]).strip.downcase.start_with?("javascript:") }
    return if scripts.empty? && handlers.empty? && urls.empty?

    raise "#{file}: the Content-Security-Policy blocks inline JavaScript; load a file from assets/ instead"
  end

  def check_link(file, node, offline)
    attr = node.key?("href") ? "href" : "src"
    link = Addressable::URI.parse(node[attr])
    return if link.scheme || link.host

    path = Jekyll::URL.unescape_path(link.path)
    target = if path.empty?
               file
             elsif path.start_with?("/")
               Pathname(path.delete_prefix(@baseurl).delete_prefix("/"))
             else
               file.dirname.join(path)
             end
    target = target.join("index.html") if path.end_with?("/")
    target = target.cleanpath
    raise "#{file}: missing target for #{node[attr]}" unless @files.key?(target)
    if !link.fragment.to_s.empty? && @pages[target]
      id = Jekyll::URL.unescape_path(link.fragment)
      raise "#{file}: missing anchor #{node[attr]}" unless @pages[target].at_xpath("//*[@id=$id]", nil, id: id)
    end

    return unless offline && !path.empty?

    # Directory URLs need explicit filenames under file://. Leave fragment-only SVG references intact.
    link.path = Jekyll::URL.escape_path(target.relative_path_from(file.dirname).to_s)
    node[attr] = link.to_s
  end

  # The offline index can be opened on its own. Other pages share the normal asset files.
  def inline_home_assets(page)
    { "assets/site.css" => "style", "assets/theme.js" => "script", "assets/study.js" => "script" }.each do |path, tag|
      element = page.at_css(%(link[href="#{path}"], script[src="#{path}"]))
      raise "index.html: expected the shared asset #{path}" unless element

      replacement = page.create_element(tag)
      replacement.content = File.read(@site.in_source_dir(path), encoding: "UTF-8")
      element.replace(replacement)
    end
  end
end

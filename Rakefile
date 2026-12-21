require "jekyll"
require_relative "_tools/site_check"

def build(folder, offline: false)
  config = Jekyll.configuration("safe" => true, "destination" => File.expand_path(folder, __dir__))
  site = Jekyll::Site.new(config)

  # Check the rendered pages before Jekyll cleans the last successful build.
  Jekyll::Hooks.register :site, :post_render do |rendered|
    next unless rendered.equal?(site)

    SiteCheck.new(site).run(offline: offline)
  end
  site.process
  puts "Built #{folder}/index.html"
end

desc "Build the site and check routes, links, posts, feed and requests"
task :check do
  build("_site")
end

desc "Run the same checks and build a double-clickable copy"
task :preview do
  build("_preview", offline: true)
end

task default: :check

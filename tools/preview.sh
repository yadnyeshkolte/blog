#!/bin/sh
# Shows the blog at http://127.0.0.1:4000/blog/ and updates it as you save.
# Needs only Docker. Stop with Ctrl+C.
set -eu
cd "$(dirname "$0")/.."
gems=${XDG_CACHE_HOME:-$HOME/.cache}/blog-gems
mkdir -p "$gems"
tty=$([ -t 0 ] && echo -it || true)
# shellcheck disable=SC2086
exec docker run --rm $tty -u "$(id -u):$(id -g)" -p "127.0.0.1:${PORT:-4000}:4000" \
  -e HOME=/tmp -e BUNDLE_PATH=/gems -e BUNDLE_WITHOUT=test -e BUNDLE_FROZEN=true \
  -v "$PWD":/srv -v "$gems":/gems -w /srv ruby:3.2 \
  sh -c 'bundle install --jobs 4 --quiet && bundle exec jekyll serve --host 0.0.0.0 --baseurl /blog --force_polling'

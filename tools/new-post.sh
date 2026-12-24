#!/bin/sh
# Starts a new post with today's date and the front matter filled in.
#   tools/new-post.sh "What I learned about GRUB"
set -eu
cd "$(dirname "$0")/.."

title=${1:-}
if [ -z "$title" ]; then
  echo 'Give the post a title: tools/new-post.sh "What I learned about GRUB"' >&2
  exit 1
fi

slug=$(printf '%s' "$title" | tr '[:upper:]' '[:lower:]' | sed 's/[^a-z0-9][^a-z0-9]*/-/g; s/^-//; s/-$//')
if [ -z "$slug" ]; then
  echo 'The title needs some letters or numbers, for the address of the post.' >&2
  exit 1
fi
file="_posts/$(TZ=Asia/Kolkata date +%Y-%m-%d)-$slug.md"
if ls _posts/*-"$slug".md >/dev/null 2>&1; then
  echo "There is already a post at /posts/$slug/. Pick another title." >&2
  exit 1
fi

quoted=$(printf '%s' "$title" | sed 's/\\/\\\\/g; s/"/\\"/g')
mkdir -p assets/img/posts   # pictures go here
cat > "$file" <<POST
---
title: "$quoted"
date: $(TZ=Asia/Kolkata date '+%Y-%m-%d %H:%M:%S') +0530
description: ""   # one sentence, shown in search results
categories: [Notes]
tags: [linux]
# To use one of these, remove just the # in front:
#image:
#  path: /blog/assets/img/posts/picture.webp
#  alt: What the picture shows
#mermaid: true
---

Start with what you built or learned, in a sentence or two.

## A section

Text, **bold**, \`code\` and [links](https://example.com).

POST
echo "Created $file"
echo "See it with: tools/preview.sh"

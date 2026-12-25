# GitHub Diaries

The blog at <https://yadnyeshkolte.pages.dev/blog/>. Posts are Markdown files in `_posts/`.

## Write a post

```sh
tools/new-post.sh "What I learned about GRUB"   # makes the file, with everything filled in
tools/preview.sh                                # http://127.0.0.1:4000/blog/, updates as you save
```

`preview.sh` needs Docker and nothing else. The first run takes a few minutes while it fetches Ruby packages.

## Front matter

The block between the two `---` lines at the top of a post:

| Line | What it does |
|---|---|
| `title` | The headline |
| `date` | Keep the `+0530`. A date in the future stays unpublished until the site is built after it |
| `description` | One sentence for search results |
| `categories` | One to four, shown beside the post in the portfolio |
| `tags` | As many as you like, in lower case |
| `image` | A picture at the top, with `path` and `alt` |
| `mermaid: true` | Turns on diagrams |
| `published: false` | Hides the post |

The address of a post is its file name without the date. Renaming the file breaks links to it.

## In the text

**A picture.** Put the file in `assets/img/posts/`, then:

```md
![What the picture shows](/blog/assets/img/posts/picture.webp)
```

**A video.** The `id` is the part after `v=` in its YouTube address:

```liquid
{% include youtubePlayer.html id="Jj1A36TeFkI" %}
```

**Code.** Name the language after the three backticks: `bash`, `java`, `python`, `yaml`.

Code that contains `{{` needs `{% raw %}` on the line before it and `{% endraw %}` on the line after, or Jekyll swallows that part.

**A diagram.** Set `mermaid: true` in the front matter, then:

````md
```mermaid
graph LR
  Browser --> API --> Database
```
````

## Publish

```sh
git add _posts assets
git commit -m "Post: What I learned about GRUB"
git push
```

That is all. The push starts the portfolio's pipeline, which builds the blog, tests it on staging and puts it on yadnyeshkolte.pages.dev. The portfolio's list of posts updates by itself. The copy on github.io is updated too.

If the post does not appear, look at the Actions tab here, then at the one in the portfolio repository.

## The look

The blog shares its design with the portfolio. Colours are the `--c-…` lines at the top of `assets/css/blog.css` and match `src/styles.css` there. The section names in `_data/spans.yml` and `assets/js/blog.js` match `src/content/spans.ts`.

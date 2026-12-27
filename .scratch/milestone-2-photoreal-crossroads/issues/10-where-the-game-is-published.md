# Where the game is published

Type: grilling
Status: resolved
Blocked by: 01, 02, 05

## Question

Does the photorealistic version stay in a public repository on GitHub Pages?

Decide, knowing the licences found in "Free assets for the crossroads" and "Free realistic people" and the size limits found in "What a recent phone can afford": whether the asset files may sit in the public repository, where large files are kept, how credit is given to asset authors in a game with no text during play, and whether showing blood changes where the game can be hosted.

From "How Harm looks": the game shows blood on adults only, without open wounds, is declared for adults (18+) and opens with a symbols-only warning; the words of the warning live in the repository's page. The answer of "How Harm looks" quotes GitHub's rules on violent content and the PEGI labels.

From "Who the people are": the people are Microsoft Rocketbox avatars under MIT, whose copyright and permission notice must travel with the files; no scan of a real person and no CC BY person is used.

From "The vehicles": the four vehicles are CC BY 4.0 models from Sketchfab, each needing author, source, licence and a note that it was modified. The truck's author also asks to be told of any use, which the licence does not require; the owner chose credit only. The owner said that only a couple of friends will play the game, while today both the repository and the page are open to anyone: decide with that in mind.

## Answer

Resolved 2026-12-27 with the owner, by grilling.

**Where**

- **It stays as it is: a public repository and a public page on GitHub Pages.** Rejected: a private repository with the game on Cloudflare Pages (one more account, publishing to redo) and a private repository with GitHub Pro (a monthly cost, and the page stays open to anyone anyway).
- **Showing blood does not change the host.** The 18+ warning of "How Harm looks" is the disclaimer GitHub's rules say can help.
- **Search engines are asked not to list the page.** An 18+ game meant for a few friends should not reach strangers by chance; friends get the link.
- **No fallback is agreed.** If GitHub ever hides or removes the page, the owner decides then. Offered and declined: Cloudflare Pages as the agreed reserve, and a version without blood.

**Which files are in the repository**

- **Only the reduced, game-ready files,** the scripts that produce them, and a list of the originals with their links. Allowed by every licence chosen so far (CC0, CC BY 4.0, MIT).
- **The originals stay on the owner's Mac,** outside git. Accepted cost: if they are lost and an author has removed the model, the game still works but that model cannot be reworked from its source. Rejected: a copy of the originals attached to a GitHub release, and everything in git (heavy for good, and files above 100 MiB are refused).

**Credit**

- **A small "i" icon on the 18+ warning screen opens a separate page,** in English, holding the warning in words, the authors and the licences. The game itself keeps no text. Rejected: the icon at the end of the Attempt, and credit only in the repository (someone given only the game's link would never see it).
- This moves the words of the warning: "How Harm looks" put them in the repository's page; they now live on this page.
- For each CC BY asset the page names author, source link, licence link and that it was modified. For Rocketbox it carries the MIT copyright and permission notice. CC0 assets need nothing.

**Facts gathered for this ticket** (read 2026-12-27; the repository through GitHub's public interface, the rest by a fetch agent)

- The repository is public, has no licence file and no forks; the page answers at its public address.
- GitHub Free offers Pages for public repositories only; Pro adds private repositories, but publishing a site privately needs an organisation on Enterprise Cloud. ([GitHub's plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans))
- Git warns above 50 MiB per file, GitHub blocks above 100 MiB, and recommends repositories under 1 GB. ([About large files](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github))
- CC BY 4.0 section 3(a)(2) lets credit be given "in any reasonable manner based on the medium, means, and context", for example through a link to a resource with the required information. ([Legal code](https://creativecommons.org/licenses/by/4.0/legalcode.en)) That an icon leading to a page is enough is the agent's reading, not legal advice.
- Should the fallback be needed: Cloudflare Pages is free, takes a direct upload, at most 25 MiB per file, and may remove "harmful" content at its own judgment. ([Limits](https://developers.cloudflare.com/pages/platform/limits/), [Developer Platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/))

**What the choice means** (the agent's own notes, not put to the owner)

- The page sits under a path of `killkrt.github.io`, where a `robots.txt` of its own has no effect. The request goes in a tag inside every published page: the game, the credits page and the determinism check. It is a request, not a lock, and the repository itself stays findable.
- Git keeps every version of a file, so reduced files are committed once approved, not at every trial.
- Pushing a branch also publishes its files: a prototype branch holding CC BY or MIT assets carries its credits before it is pushed.
- The credits page is also the natural place for the notices of the libraries the game ships, such as three.js and Jolt.

No glossary term changed. No ADR: the choice can be reversed cheaply.

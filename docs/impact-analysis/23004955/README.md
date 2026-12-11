# CR: Council report emails should include a map image and the reporter's photos as attachments

| | |
|---|---|
| Student | Ku Kian Xiang (23004955), Group 8 |
| Repository | [JayasharmaNaidu/fixmystreetG8](https://github.com/JayasharmaNaidu/fixmystreetG8), a fork of Sinar/fixmystreet: the AduanKu ("Baiki") cobrand on FixMyStreet v2.6 |
| Branch | `assignment_kukianxiang` |
| Evidence folder | [`docs/impact-analysis/23004955/`](https://github.com/JayasharmaNaidu/fixmystreetG8/tree/assignment_kukianxiang/docs/impact-analysis/23004955) (screenshots, graphs and their `.dot` sources, raw `.eml` emails) |
| Issue | [Sinar/fixmystreet#43](https://github.com/Sinar/fixmystreet/issues/43) "Email reports should have map image, image attachment" |

All code links point to commit [`a64fb3a`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5), which was `master` when I did the analysis, so the line numbers stay correct. No code was changed for this assignment.

---

## A1. Describe and classify the CR

**CR.** When AduanKu sends a new report to a council, the email should carry a map image of the problem location and the reporter's photos as real file attachments, so moderators can save them and upload them into the council's own complaint or CRM system. Issue [#43](https://github.com/Sinar/fixmystreet/issues/43) was opened on 27 Sep 2013 by `kaerumy` and is still open.

**What happens today.** I ran the system in Docker, made a report with a 1.2 MB photo, ran `bin/send-reports` and opened the council email in MailHog.

* With the AduanKu email templates that are in the repo, the email is 1,746 bytes of plain text. Every field is an unfilled 2013 placeholder such as `<?=$values['title']?>`, and the only "photo" is a hard-coded link to `http://aduanku.my/photo/...`, a domain that no longer works (Fig A1-1).
* Our Docker setup only mounts two of those templates, so FixMyStreet's default template is used instead. The map and a 3,246-byte thumbnail of the first photo are embedded inside the HTML body (Fig A1-2). Neither is an attachment (Fig A1-3), and the stored photo is 1,215,063 bytes. The plain-text part prints `HASH(0x60ca49d6bae8)` where the nearest address should be (Fig A1-4).

After the change, the council receives a different email, so the behaviour of the system changes.

**Classification: perfective.** Sending reports already works as designed. The CR adds an output that users (moderators) asked for. The Chapter 2 notes describe perfective maintenance as making improvements to user experience, for example making "the program outputs ... more readable". In Kitchenham's terms it is an enhancement that adds a new requirement. Rewriting the broken 2013 template also removes a fault, but that is only a means to deliver the new output, so the CR as a whole is perfective rather than corrective. It is not adaptive either, because no change in the environment forces it.

| Fig A1-1: council email with the AduanKu templates in the repo | Fig A1-2: council email with our current Docker setup |
|---|---|
| ![AduanKu template email](a1-1-email-aduanku-templates.png) | ![Current HTML email](a1-2-email-current-html.png) |

| Fig A1-3: MIME parts, map and thumbnail are inline only | Fig A1-4: plain-text part, with the HASH bug |
|---|---|
| ![MIME parts](a1-3-email-current-parts.png) | ![Plain text part](a1-4-email-current-plain.png) |

## A2. Position impact analysis in the maintenance process

IEEE/EIA 1219 has seven phases: Problem Identification, **Analysis**, Design, Implementation, System Test, Acceptance Test and Delivery. Impact analysis takes place in the **Analysis** phase. In ISO/IEC 14764 the same work is the *Problem and Modification Analysis* activity.

* **Input.** The modification request that was accepted and classified in Problem Identification. Here that is issue #43, classified as perfective in A1. The phase also takes in the current system: source code, email templates, configuration, the git history and the issue tracker. AduanKu has no requirement or design documents, so the code and its history are the main inputs.
* **What the phase does.** It runs a *feasibility analysis* (determine the impact of the change, look at other solutions, and weigh cost against benefit). It then runs a *detailed analysis* (firm up the requirement, identify the software components involved, and set a test strategy and an implementation plan).
* **Decisions it supports for this CR:**
  1. **Approach.** Add the attachments in a Baiki cobrand hook instead of changing shared FixMyStreet code. B1 shows the hook already exists for this purpose.
  2. **Scope.** The 2013 `submit.txt` must be rewritten in the same change, otherwise the attachments arrive inside an email full of placeholders.
  3. **Cost.** 3 files to modify, 1 more likely (B4), and 19 components to retest (B5).
  4. **Go or no-go, with conditions.** The risk is medium (B5), so the change can go ahead with a size limit on attachments and a fallback when the map cannot be built.

## A3. Define the impact sets

Definitions follow Chapter 6. The last column says what each set holds for this CR.

| Set | Definition in my own words | For my CR |
|---|---|---|
| **SIS** (Starting Impact Set) | My first list of what must change, taken from the CR and a first look at the code. | `Cobrand/Baiki.pm` (new hook), `templates/email/baiki/submit.txt` (rewrite) and a new `templates/email/baiki/submit.html` (B1). |
| **CIS** (Candidate Impact Set) | The SIS plus everything my analysis methods say could be affected through a dependency. | The 3 SIS items, C1 to C19 and F1 to F4 in the B3 table: 26 entries. |
| **AIS** (Actual Impact Set) | What is really changed once the CR is implemented. | Expected: the 3 SIS files, plus `docker-compose.yml` (B4). A new `t/cobrand/baiki.t` test is recommended. |
| **FPIS** (False Positive Impact Set) | Items that were predicted to be impacted but were not. Formula: FPIS = (CIS ∪ DIS) \ AIS. | Mainly F1 to F4 (for example the Zurich hook in B4). By the formula, the "retest only" items that end up unchanged also fall in this set. |
| **DIS** (Discovered Impact Set) | Items outside the CIS that turn out to be impacted while the CR is implemented. | Likely `docker-compose.yml` lines 37 to 38 and `SendReport/Baiki.pm` (B4). |

## A4. Traceability versus dependency analysis

* **Traceability analysis** follows links between artefacts across the life cycle, such as requirement → design → code → test. Links can be horizontal (between different models) or vertical (within one model). It answers questions like "which code and tests belong to this requirement?".
* **Dependency analysis** works at the code level. It uses call graphs, data and control dependencies and program dependency graphs to find which components depend on the ones being changed.

**I mainly rely on dependency analysis** because AduanKu has almost nothing to trace:

* There is no SRS or design document. The repo's `docs/` folder is the upstream fixmystreet.org website, which mentions AduanKu only as an example site ([docs/index.md:42](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/docs/index.md#L42), [docs/sites.md:36](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/docs/sites.md#L36)).
* There are no Baiki tests: `t/cobrand/` has no `baiki.t`.
* The only issue-to-code link is commit `f5b8b0eb2` (Fig B2-5). It added a photo link as a stop-gap three weeks after issue #43 was opened, without naming the issue.

So I built the CIS from call, data and configuration dependencies (B::Xref and `git grep`). I used git history to support it with co-change data and that one trace link.

## B1. Identify the SIS

| ID | File | What changes | How I found it |
|---|---|---|---|
| S1 | [`perllib/FixMyStreet/Cobrand/Baiki.pm`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Cobrand/Baiki.pm), package `FixMyStreet::Cobrand::Baiki` | Add `munge_sendreport_params($row, $h, $params)`. It fills `$params->{_attachments_}` with the full-size photos (`get_photoset` → `get_raw_image`) and the map image (`static_map`). | I traced back from the code that sends the council email: [`SendReport/Email.pm:81`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/SendReport/Email.pm#L81) calls this hook on the report's cobrand. A keyword search showed [`Cobrand/Zurich.pm:1035-1063`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Cobrand/Zurich.pm#L1035-L1063) already attaches photos this way, so this is the intended extension point. Baiki.pm is only 11 lines today. |
| S2 | [`templates/email/baiki/submit.txt`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/templates/email/baiki/submit.txt) | Rewrite the text body from 2013 PHP-style placeholders into Template Toolkit, and drop the dead `aduanku.my` photo link. | I read the real council email (Fig A1-1). [`get_template()`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/SendReport/Email.pm#L46-L49) returns `'submit.txt'`, and `git grep` counts 17 old placeholders in this file (Fig B2-4). |
| S3 | `templates/email/baiki/submit.html` (new file) | Add an HTML version based on [`templates/email/default/submit.html`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/templates/email/default/submit.html), so the map also shows in the email body. | I read [`Email.pm` `get_html_template()` lines 135-143](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Email.pm#L135-L143): an HTML template is used only if it sits in the same folder as the `.txt`. Because `baiki/submit.txt` exists, `default/submit.html` is skipped. |

No database table changes: photos are already stored in `problem.photo` and the `upload/` folder. I considered putting the shared `templates/email/default/_email_sidebar.html` in the SIS, which embeds the map. I left it out because 8 other emails use it (F3), and the CR can be met without touching it.

## B2. Dependency analysis with tools

I used three techniques: a static analysis tool, a keyword search covering data and configuration, and version history. I ran every command from the repo root in Git Bash; each screenshot shows the exact command and its real output.

### Tool 1: B::Xref (static analysis, call dependencies)

`B::Xref` is Perl's built-in cross-referencer (`perl -MO=Xref`). It compiles a module and lists, for each subroutine, the functions it calls with their line numbers. Compiling needs every CPAN dependency, so I ran it inside the `fixmystreet/fixmystreet:v2.6` image (Perl 5.24.1, B::Xref 1.05) against our repo's code. I filtered each subroutine's section with `awk`, hiding its local variables.

![Fig B2-1](b2-1-xref-sendreport-email.png)

**Fig B2-1.** `SendReport::Email::send` calls `FixMyStreet::Email::send_cron` at line 101. That calls `get_html_template` (167) and `_render_template` (173 to 181), which render S2, S3 and the two Baiki header templates (C9). This gives C1 → C4 → C9. Method calls show only as `??` with no package (lines 65, 86, 101), and line 81, `$cobrand->call_hook(...)`, is missing completely.

![Fig B2-2](b2-2-xref-reports.png)

**Fig B2-2.** Running Xref on the cron module `Script/Reports.pm` compiles 803 files, but `SendReport/Email.pm` is **not** one of them. Only `SendReport.pm` is (C11), because senders are loaded at run time by Module::Pluggable. In `Cobrand::Base::call_hook` the call is `->$method` (line 77): the method name is held in a variable, so no static tool can see that it ends in Baiki's hook (C2). `Problem::static_map` calls `FixMyStreet::Map::set_map_class` and `LWP::Simple::get` (line 1057), so the map depends on the Map classes and on downloading tiles from the network (C13, C14).

### Tool 2: `git grep` (usages, data and configuration)

Text search over Perl code, templates, the SQL schema and YAML config. It works like "Find Usages", but it also reaches files that are not Perl.

![Fig B2-3](b2-3-git-grep-code.png)

**Fig B2-3.** The hook is called in one place (`SendReport/Email.pm:81`) and defined only by Zurich (F2). `_attachments_` is consumed by `construct_email` (`Email.pm` 329, 347, 360 to 361), so this is where S1's data ends up (C4). `static_map` and `get_raw_image` are the producers of the map and the photos (C6, C7). `submit.txt` is named in `SendReport/Email.pm:48` (C1). Nine default HTML emails wrap `_email_sidebar.html`; only `submit.html` matters for this CR (C8, F3). The other `_attachments_` and `static_map` users (`App.pm`, `send-rdi-emails`, `Controller/Report.pm`) are separate paths (F4).

![Fig B2-4](b2-4-git-grep-data-config.png)

**Fig B2-4.** Data and configuration dependencies:
* **Photo storage.** Photos live in the `problem.photo` column (`db/schema.sql:191`) and in files under `UPLOAD_DIR`, read through `PHOTO_STORAGE_BACKEND` (C15).
* **Staging flag.** `send_reports: 0` means "staging", so the council email goes to the reporter instead. My test run confirmed this: the To address was the reporter's (C16).
* **Other config.** `MAP_TYPE` and `LANGUAGES` also change the result. `LANGUAGES` picks the template folder through `path_to_email_templates` (C3, C16).
* **Sender class.** `Reports.pm:143` builds the sender's class name from a string stored in the database (used in B4).
* **Old placeholders.** 10 Baiki templates still contain them, and `submit.txt` has the most (17).

### Tool 3: `git log` (version history and co-change)

![Fig B2-5](b2-5-git-log-history.png)

**Fig B2-5.** All AduanKu work on these files was done by Chee Leong in 2013 and 2014. Commit `f5b8b0eb2` (21 Oct 2013) changed `Baiki.pm` and `submit.txt` together to add a "Tracking Id" and a "Download the image here" link. That is Sinar's temporary workaround for the same need, made about three weeks after issue #43 was opened. The same day, `b0890f824` added `SendReport/Baiki.pm` (used in B4).

![Fig B2-6](b2-6-git-cochange-submit.png)

**Fig B2-6.** `submit.txt` changed in 5 commits. Its most frequent partners are `submit-example.txt` and `submit-brent.txt` (3 each), then `site-name.txt` and `signature.txt` (2 each, C9) and `Baiki.pm` (1, S1). B4 explains why the top two are false positives (F1).

![Fig B2-7](b2-7-git-cochange-sendreport.png)

**Fig B2-7.** `SendReport/Email.pm` changed in 52 commits, almost all upstream. It often changes together with `SendReport.pm` (10, C11), `Cobrand/Default.pm` (10, C3), `t/app/sendreport/email.t` (8, C17) and `DB/Result/Problem.pm` (8, C6). `Open311.pm` and `ResultSet/Problem.pm` (15 each) belong to other send methods, so I did not add them.

**Supporting check (not counted as one of the tools).** I also ran the system on a throwaway Docker copy and captured the emails in MailHog (Fig A1-1 to A1-4, and the raw `.eml` files in `evidence/`). This confirmed the current behaviour, the `HASH(0x...)` value from `find_closest` (C12) and the staging redirect (C16).

## B3. Build the CIS with ripple levels

Level 0 is the SIS. Level 1 depends directly on an SIS item, level 2 on a level-1 item, and so on. I count a dependency in either direction, because Chapter 6 says a change to M can impact the functions M invokes and the ones that invoke it. Rows F1 to F4 were flagged by a tool but are likely false positives (B4).

| ID | Component | Dependency type | Level | How found | Action |
|---|---|---|---|---|---|
| S1 | `Cobrand/Baiki.pm`: new `munge_sendreport_params()` | - | 0 | B1 | **Modify** |
| S2 | `templates/email/baiki/submit.txt` | - | 0 | B1 | **Modify** |
| S3 | `templates/email/baiki/submit.html` | - | 0 | B1 | **Modify** (new) |
| C1 | [`SendReport/Email.pm`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/SendReport/Email.pm#L56-L112) `send()` calls the hook (81); `get_template()` names `submit.txt` (48) | call | 1 | git grep (B2-3), Xref (B2-1) | Retest |
| C2 | [`Cobrand/Base.pm`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Cobrand/Base.pm#L74-L78) `call_hook()` runs `->$method` (77) | call (dynamic) | 1 | Xref (B2-2), manual trace (B4) | Retest |
| C3 | [`Cobrand/Default.pm`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Cobrand/Default.pm#L53-L60): parent of Baiki; `path_to_email_templates()` picks the template folder | inheritance | 1 | `use base` in Baiki.pm:2; co-change (B2-7) | Retest |
| C4 | [`Email.pm`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Email.pm#L152-L194) `send_cron()`, `get_html_template()` (136), `construct_email()` reading `_attachments_` (329 to 362) | call, data | 1 | Xref (B2-1), git grep (B2-3) | Retest |
| C5 | [`Script/Reports.pm`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Script/Reports.pm#L78-L113) `send()` builds `%h`, passed to the hook and the template (228) | data | 1 | git grep, manual trace (B4-1) | Retest |
| C6 | [`DB/Result/Problem.pm`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/DB/Result/Problem.pm#L1024-L1101) `static_map()` builds the map JPEG | call | 1 | git grep (B2-3), Xref (B2-2) | Retest |
| C7 | [`Roles/PhotoSet.pm`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Roles/PhotoSet.pm#L20-L27) `get_photoset()`, [`App/Model/PhotoSet.pm`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/App/Model/PhotoSet.pm#L175-L187) `get_raw_image()` | call | 1 | git grep (B2-3) | Retest |
| C8 | `templates/email/default/_email_settings.html`, `_email_top.html`, `_email_sidebar.html`, `_email_bottom.html` | call (template include) | 1 | git grep (B2-3), reading `default/submit.html` | Retest |
| C9 | `templates/email/baiki/site-name.txt`, `signature.txt` | data | 1 | Xref `_render_template` 173 to 174 (B2-1), co-change (B2-6) | Retest |
| C10 | [`bin/send-reports`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/bin/send-reports#L28) (cron entry point) | call | 2 | manual trace (B4-1) | Retest |
| C11 | [`SendReport.pm`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/SendReport.pm#L6-L10): Module::Pluggable loads every sender | call (plugin) | 2 | Xref file list (B2-2), co-change (B2-7) | Retest |
| C12 | [`Cobrand/Default.pm` `find_closest()`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Cobrand/Default.pm#L533) → `closest_address` (Reports.pm:103) | data | 2 | system run (Fig A1-4) | Retest |
| C13 | `Map.pm`, `Map/OSM.pm` (`set_map_class`, `generate_map_data`, `map_tiles`) | call | 2 | Xref (B2-2) | Retest |
| C14 | OSM tile server via `LWP::Simple::get` ([Problem.pm:1057](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/DB/Result/Problem.pm#L1057)) and Image::Magick ([209 to 213](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/DB/Result/Problem.pm#L209-L213)) | call (external) | 2 | Xref (B2-2) | Retest |
| C15 | `PhotoStorage/FileSystem.pm`, `upload/` folder, `problem.photo` column ([schema.sql:191](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/db/schema.sql#L191)) | data | 2 | git grep (B2-4) | Retest |
| C16 | [`conf/general.yml-docker`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/conf/general.yml-docker#L57-L58): `send_reports`, `LANGUAGES`, `PHOTO_STORAGE_BACKEND`, `MAP_TYPE` | configuration | 2 | git grep (B2-4), system run | Retest |
| C17 | `t/app/sendreport/email.t` | co-change | 2 | git log (B2-7) | Retest (run it) |
| C18 | `Email/Sender.pm` (called by `send_cron` at 191) and `SMTP_SMARTHOST` | call, configuration | 2 | reading C4, git grep (B2-4) | Retest |
| C19 | The council's mail server size limit (Sinar [#11](https://github.com/Sinar/fixmystreet/issues/11)) | configuration (external) | 3 | issue tracker | Retest (send a large report) |
| F1 | `baiki/submit-brent.txt`, `submit-example.txt`, `confirm_report_sent.txt` | co-change | 1 | git log (B2-6) | None: likely false positive |
| F2 | [`Cobrand/Zurich.pm`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Cobrand/Zurich.pm#L1035) `munge_sendreport_params()` | call (same hook name) | 2 | git grep (B2-3) | None: likely false positive |
| F3 | 8 other default HTML emails that wrap `_email_sidebar.html` | call (template) | 2 | git grep (B2-3) | None: likely false positive |
| F4 | `App/Controller/Report.pm:598` (web map image), `App.pm:388` and `bin/oxfordshire/send-rdi-emails:53` (`_attachments_`) | call, data | 2 | git grep (B2-3) | None: likely false positive |

![Fig B3-1](b3-1-call-graph.png)

**Fig B3-1.** Call graph of the council email path. Solid edges were reported by B::Xref. Blue dashed edges are method or dynamic calls that Xref could not see, so I found them with `git grep` and by reading the code. Green dotted edges are template includes. Red marks the SIS and the planned new calls. Note that the only way into S1 is through two dynamic calls (`$sender->send` at Reports.pm:228 and `->$method` at Base.pm:77).

![Fig B3-2](b3-2-ripple-graph.png)

**Fig B3-2.** Ripple effect from the SIS outward. The IDs match the table above, edge labels give the dependency type, and grey dashed boxes are the likely false positives. Sources for both graphs are in `graphs/*.dot` (Graphviz 9.0).

## B4. Check your estimate

### Manual trace: SIS → level 2 (`bin/send-reports`)

![Fig B4-1](b4-1-manual-trace.png)

I followed one path by hand, the one B::Xref lost (Fig B4-1):

1. [`bin/send-reports:28`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/bin/send-reports#L28) calls `FixMyStreet::Script::Reports::send()`. This is C10, run by cron.
2. [`Reports.pm:78`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Script/Reports.pm#L78) builds `%h` from the report row. It then adds `has_photo` (89), `image_url` (90) and `closest_address` (103, from `find_closest`, C12). At [line 228](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Script/Reports.pm#L228) it calls `$sender->send($row, \%h)`. The class of `$sender` is built from a string at [line 143](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Script/Reports.pm#L143). For a council with no send method set, [`_fallback_body_sender`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Cobrand/Default.pm#L917-L921) returns `'Email'`, so it is `SendReport::Email` (C1).
3. [`SendReport/Email.pm:58`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/SendReport/Email.pm#L58) receives `($row, $h)`. Line 74 gets the report's own cobrand object, which is Baiki for an AduanKu report. Line 81 calls `$cobrand->call_hook(munge_sendreport_params => $row, $h, $params)`.
4. `Baiki` inherits `call_hook` through `Default` ([Baiki.pm:2](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Cobrand/Baiki.pm#L2), C3). [`Base.pm:76`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Cobrand/Base.pm#L76) looks the method up by name with `can`, and line 77 calls it. So S1 receives the same `$h` and `$params`.
5. Going forward again, whatever S1 puts in `$params->{_attachments_}` reaches `send_cron` (Email.pm:101). [`construct_email`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Email.pm#L360-L363) then adds each one as a MIME part and makes the email `multipart/mixed`.

**Result.** The path exists and C10 is two dependency steps from the SIS (through C5), so level 2 is right. The trace also showed a risk the tools missed: if the hook name is mistyped, `can` returns false and `call_hook` returns quietly (Base.pm:76). There would be no error and simply no attachments, so the tests must check that the attachments are really there.

### Likely false positive: `Cobrand/Zurich.pm` (F2)

`git grep` matched `munge_sendreport_params` in both [`Zurich.pm:1035`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Cobrand/Zurich.pm#L1035) and the caller, so a text tool links Zurich to C1. In practice the hook is called on the **report's own** cobrand object (`SendReport/Email.pm:74`), and our config allows only `baiki` ([general.yml-docker:192-193](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/conf/general.yml-docker#L192-L193)). Zurich's method never runs for an AduanKu report, and the CR does not change it. Other examples:

* **F1, the co-change partners.** `submit-brent.txt` and `submit-example.txt` are the top co-change partners, but nothing loads them (`git grep` finds no reference). `confirm_report_sent.txt` is only sent if `report_sent_confirmation_email` is set, and it is `''` in [`Default.pm:1049`](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Cobrand/Default.pm#L1049).
* **F3, the other HTML emails.** These use the sidebar, but we are not changing the sidebar, and their Baiki `.txt` twins block them anyway.

![Fig B4-2](b4-2-possible-dis.png)

### Possible DIS (Fig B4-2)

1. **`docker-compose.yml` lines 37 to 38 (configuration file).** The container only sees the Baiki email templates that are mounted one by one, and only `site-name.txt` and `signature.txt` are. A new `submit.txt` or `submit.html` would exist in the repo but never reach the running app, so the change would appear to do nothing. B::Xref reads only Perl, and my `git grep` searches covered `perllib`, `templates`, `bin`, `conf` and `db`, so neither flagged it. It will almost certainly be in the AIS: two more mount lines are needed.
2. **`SendReport/Baiki.pm` (reflection through database data).** The sender class comes from a string in the database (`body.send_method` or `contact.send_method`, [Default.pm:906-911](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/Cobrand/Default.pm#L906-L911)). Module::Pluggable loads every `SendReport::*` class, including Sinar's `SendReport::Baiki`. That class overrides `send()` and calls `FixMyStreet::App->send_email_cron` ([SendReport/Baiki.pm:25](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/perllib/FixMyStreet/SendReport/Baiki.pm#L25)), a function that no longer exists. If an admin set a council's send method to "Baiki", the new hook would be skipped and sending would fail. This depends on data, so no static tool can see it.

## B5. Effort, risk and tool reflection

**Size of the change**

* **Modify: 4 files.** The 3 SIS files plus `docker-compose.yml`. Rough size: S1 about 30 lines of Perl, S2 about 40 lines of template, S3 about 60 lines (mostly the default HTML layout), and 2 lines of compose config. A new `t/cobrand/baiki.t` (about 60 lines) is recommended because AduanKu has no tests.
* **Retest: 19 components** (C1 to C19), about 25 files. Rows F1 to F4 need no work.
* **ChangeRate** (Chapter 6: |CIS| / |System|). 14 of the 198 Perl modules in `perllib/FixMyStreet` are in the CIS (excluding false positives), about **7%**. The impact is local and does not spread through the whole system.
* **Effort.** Roughly 2 person-days: half a day to code, half a day for tests, and one day to retest the 19 components (with 0, 1 and 3 photos, Malay and English, and the network off).

**Risk: medium.**

* **Why it is not low:**
  * **Exposure.** Every report email to every council goes through S2 and S3. A template mistake breaks all of them, and a failed send leaves reports unsent (Reports.pm:266 records the failure and retries).
  * **External dependencies.** The map needs the OSM tile server and Image::Magick. If the tiles fail, `static_map` simply returns nothing (Problem.pm:1059, 1071 to 1074), so the map goes missing without any error.
  * **Email size.** The full photo in my test was 1.2 MB, compared with the 3 KB thumbnail today. Base64 adds about 33%, and a report can have up to 3 photos (`maxFiles: 3` in [fixmystreet.js:664](https://github.com/JayasharmaNaidu/fixmystreetG8/blob/a64fb3a46e4dadf6db69f4f376788d777bafd2c5/web/cobrands/fixmystreet/fixmystreet.js#L664)), so one email can reach about 5 MB. Some council mail servers may reject that (Sinar issue #11).
  * **Silent failure.** The dynamic hook fails silently if it is wrong (B4), and there are no Baiki tests.
* **Why it is not high:** There is no database schema change. No shared FixMyStreet module is modified, because all the new code sits in Baiki files. Rolling back is easy: remove the hook and the templates.
* **Mitigation:** Cap the total attachment size and keep the report link as a fallback. Test with the network off, and add `t/cobrand/baiki.t`.

**Tool reflection**

| Tool | Strength | Limitation |
|---|---|---|
| B::Xref (`perl -MO=Xref`) | Gives a compiler-accurate list of direct function calls with line numbers (for example `send` → `send_cron` at 101), with no false matches from comments or strings. | Cannot resolve method calls or dynamic dispatch (`->$method`, `$sender->send`), run-time plugin loading, closures or template calls, so it found **no** direct link to the SIS. It also needs the full v2.6 environment just to compile. |
| `git grep` | Fast, and it searches everything: templates, YAML config and the SQL schema. It found the hook call, the `_attachments_` consumers and the config keys that Xref cannot see. | Plain text with no meaning: it matched the Zurich hook and unrelated `_attachments_` users (false positives). It also misses names built at run time (Reports.pm:143) unless you already know the string to search for. |
| `git log` co-change | Shows hidden coupling and history. Commit `f5b8b0eb2` ties `Baiki.pm` and `submit.txt` to the same need and is the only trace link from the issue to the code. | AduanKu's own history is short and old (2013 to 2014), and bulk commits inflate the counts: `submit-brent.txt` is the top partner but is never used. Upstream commits dominate the partners of `SendReport/Email.pm` (for example `Open311.pm`). |

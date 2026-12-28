# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased] (Preview)

### Added

- (**Downloads**) Show chapter download error
- (**Library**) Add setting to notify about new chapters of library entries
- (**Manga**) Show the reading progress of partially read chapters in the chapter list and reading history
- (**Settings**) Add `databaseSchema`, `hikariMaxPoolSize` settings
- (**Reader**) Add option to automatically crop blank borders around pages

### Changed

- (**Global**) Abort normal requests after 20s, backup file requests after 10m and image requests after 90s
- (**Global**) Force the navigation bar to be collapsed on smaller devices
- (**Global/Manga/Chapter**) Show app context menu on the first right click and the native context menu on the second right click
- (**Manga**) Show the `Default` category in the category selection dialog
- (**Migration**) Use the bulk migration flow for single entry migrations
- (**Settings**) Show settings as "two-pane layout" on large screens
- (**Reader**) Resume chapters based on their last read page in case the chapter got opened directly via it's url and not from within the app
- (**Reader**) Always resume chapters based on the current position when refreshing the app from within the reader

### Fixed

- (**Source**) Fix potential white screen when opening the language/source filter in the browse source page
- (**Source**) Fix crash when selecting a saved search with filters that was saved before r3518
- (**Manga**) Fix incorrect markdown parsing of descriptions (e.g., \~text\~ being shown as ~~text~~)
- (**Manga**) Fix missing chapter detection across invalid chapter numbers in the chapter list
- (**Reader**) Fix entering fullscreen when opening the reader from the library continue read button
- (**Reader**) Fix reader trying to open/opening the previous/next chapter randomly when first opening the reader or changing the page via the progress bar with a continuous vertical reading mode and original image scale type
- (**PWA**) Fix PWA on iOS 27
    - Get rid of the status bar background color fade effect
    - Prevent the top content of dialogs from being hidden by the ios status bar
- (**Settings/Tracker**) Fix oauth login while using a subpath
- (**Library**) Fix manga sort order not updating after manga data changed (e.g. sort by unread chapters and the unread count of a manga changes)

## [20260929.01] (r3518) - 2026-09-29

### Added

- (**Global/Search**) Increase appbar search width when active
- (**Global/Search**) Remember submitted searches and offer them in the search bar, each removable from the dropdown
- (**Manga**) Add per-manga notes
- (**Download**) Add button to retry all failed downloads
- (**Reader**) Add fullscreen setting (does nothing on iOS)
- (**Library**) Add `reset` button to library filters
- (**Library**) Add option to apply `tracker` filter either with `AND` or `OR` logic
- (**Library**) Add fuzzy search, which tolerates typos and words in a different order and shows the closest matches first. Can be turned off in the library settings
- (**Library**) Add autocomplete to the search bar, suggesting the entries of the category that is being searched. Pressing `tab` selects the suggested live auto-completion
- (**Sync**) Add sync button to the app bar of the library and updates pages
- (**Browse/Extension**) Add search suggestions to extensions browse tab

### Changed

- (**Extension**) Install extension when clicking card of uninstalled extension
- (**Extension**) Show sources of extension as disabled in case the language itself is disabled. Enabling such a source will enable the language as well
- (**Extension/Source**) Keep language filter sorting stable while changes are temporary
- (**Extension/Source**) Additionally, show the english name of a language in the language filter
- (**Updates/History/Downloads**) Show scanlator of chapter
- (**Updates**) Improve render performance of the collapsed more updates
- (**Migration**) Improve render performance of the migration search and execution page
- (**Migration**) Show source id for missing source title for source entries
- (**Library**) Prevent randomizing category sort order everytime category gets opened
- (**Library**) Apply `source/tracker/status` filter using `OR` logic. I.e., show entries that are from any of the included `source/tracker/status`
- (**Reader**) Open the first page when going to the previous chapter
- (**Download**) Group downloads by source
- (**Download**) Add series bulk actions
- (**Download**) Make downloads cancelable outside the download queue page
- (**Global search**) Show count of entries in the library of each source
- (**Manga**) Show description as markdown
- (**Appearance**) Additionally, show the english name of a language in the language select dropdown
- (**History**) Show the last read chapter per manga per day

### Fixed

- (**Browse**) Fix filtering with nested group changes
- (**Library**) Fix source filter potentially causing all manga to get filtered out
- (**Chapter**) Fix missing chapters before the first available one not being considered in the total missing chapter count (Example: chapters 1-5 are missing, first available chapter is 6. Chapters 1-5 weren't counted as missing in the total missing chapter amount)
- (**Reader**) Fix invisible transition page text
- (**Category**) Fix being unable to type a trailing space while editing the category name
- (**Migration**) Fix not respecting the next higher priority source for match selection

### Translations

Feel free to translate the project on [Weblate](https://hosted.weblate.org/projects/suwayomi/suwayomi-webui/)

Thanks to everyone that contributed to the translation of this project.

#### Added

- Catalan (by Kisnov)

#### Updated

- Indonesian (by Arif Budiman)
- Hebrew (by CyberMageIL)
- French (by Damien O'Neil)
- German (by Constantin Piber)
- Portuguese (by Herta)
- Chinese (Simplified) (by 無情天)
- Polish (by UnknownSkyrimPasserby)
- Russian (by Sazuru)
- Vietnamese (by Durin)
- Chinese (Traditional) (by js850604)

### Contributors

Thanks to everyone that contributed to this release

@schroda, @weblate, @cpiber, @Daemonhellz, @Kisnov, @leollo98, @js850604, @kofzhanganguo, @Aryan795, @github-actions[bot], @CyberMageIL, @Sazuru, @Durin-Code, @aitiotekt, @kaiserbh, @dollproxy, @UnknownSkyrimPasserby, @Seanstoppable, @web-flow, @Copilot, @manilkadev3-max, @arifpedia, @NagaYZ

## [20260726.01] (r3379) - 2026-07-26

### Added

- (**Manga**) Add share button (secure context (localhost, https))
- (**Reader**) Add share button to desktop navigation bar (secure context (localhost, https))
- (**Library**) Show filtered item count in active category tab

### Changed

- (**Reader**) Hide share button in unsecure context (not localhost or https)
- (**Reader**) Use device share functionality for "Share" button in reader mobile header (secure context (localhost, https))
- (**Extension**) Hide extension store copy button in unsecure context (not localhost or https)
- (**Library**) Open random manga based on active category and filters

### Fixed

- (**Global**) Fix local and session storage being shared between instances on the same domain with different subpaths
- (**Reader**) Fix electron asking for "wake lock" permission even with the "Keep screen on" setting disabled
- (**Reader**) Fix page resume in chromium browsers

### Translations

Feel free to translate the project on [Weblate](https://hosted.weblate.org/projects/suwayomi/suwayomi-webui/)

Thanks to everyone that contributed to the translation of this project.

#### Added

- Chinese (Traditional) (by hjd9111202, js850604)

#### Updated

- Chinese (Simplified) (by 無情天)
- Hebrew (by CyberMageIL)
- French (by Damien O'Neil)

### Contributors

Thanks to everyone that contributed to this release

@github-actions[bot], @weblate, @CyberMageIL, @Daemonhellz, @hjd9111202, @js850604, @kofzhanganguo, @schroda

## [20260722.01] (r3355) - 2026-07-22

### Added

- (**Migration**) Add a search option to ignore outdated matches
- (**Migration**) Add a search option to ignore matches with missing chapters
- (**Migration**) Add "local source" as a possible destination source
- (**Migration**) Add option to abort entries that are searching or are waiting to get migrated
- (**Migration**) Add "in library" indicator
- (**Settings/WebView**) Add setting to enable/disable WebView
- (**Settings/Sync**) Add sync settings
- (**Reader**) Add setting to keep the screen on while reading
- (**Reader**) Add auto background color setting
- (**Extension**) Support installing external JARs
- (**Library**) Add source filter
- (**Library**) Add random sort option to library
- (**Library**) Add button to open random library entry

### Changed

- (**Migration**) Show "abort" button during active bulk migration search
- (**Migration**) Keep the migration page open when aborting during the actual migration execution
- (**Migration**) Prevent concurrent requests to the same tracker
- (**Migration**) Allow only 2 tracker requests per second
- (**Migration**) Sort manga to migrate selection by title and by recently added to the library
- (**Migration**) Sort destination source selection by same order as browse source page
- (**Migration**) Sort entries in search/execution page by title
- (**Migration**) Prevent a manual selected match from getting automatically overwritten by a new-found match
- (**Migration**) Abort active search when selecting a match through the manual search
- (**Migration**) Sort unselected matched entries by 1. their latest chapter, 2. their source priority, 3. their title
- (**Migration**) Change migration match exclude/include icons
- (**Migration**) Show the exclude/include button only for an entry with a selected match
- (**Migration**) Allow resuming a migration only in a secure context (localhost or https)
- (**Migration**) Show dialog on manual search selection to optionally open the search result entry instead of selecting it
- (**Migration**) Show "manual search matches" under "other matches"
- (**Source/Extension**) Rename language "All" to "Multi"
- (**Settings/Extension**) Renamed "extension repo" to "extension stores"
- (**Reader**) Simplify changing settings in desktop sidebar
- (**Reader**) Ignore tap zone clicks while window does not have focus
- (**Reader**) Improve preloading pages from the previous/next chapter
- (**Reader**) Show page number with the standard desktop progress bar selected
- (**Category**) Require confirmation before deleting a category
- (**Download**) Respect manga chapter filters on bulk manga download in the library
- (**History**) Show only the last read chapter per manga
- (**Updates**) Show only the first unread chapter per manga per day
- (**Manga**) Hide details page title copy button in unsupported environments (secure context (https, localhost) required)
- (**Library**) Collapse `Status`, `Tracked` and `Source` filters

### Fixed

- (**General**) Fix long press actions on desktop
- (**Migration**) Fix aborting bulk migration search/execution while webUI is served on a subpath
- (**Migration**) Fix retry button never being shown for failed search/migration entries
- (**Migration**) Fix showing an empty "Available" source group header when all sources are selected
- (**Migration**) Fix showing no info message when no sources are available to select as destinations
- (**Migration**) Fix duplicated search matches after resuming the migration search
- (**Migration**) Fix search progress not getting updated after a manual search
- (**Migration**) Fix going back to the migration page after a manual search with a changed search string
- (**Migration**) Fix being able to start search without selected destination sources
- (**Migration**) Fix search hotkey (ctrl+f) in the single manga migration search page not focusing the search textfield
- (**Migration**) Fix missing manual search option for in progress entry search without a selected match on mobile
- (**Migration**) Fix being unable to retry failed search for a match without a selected match
- (**Migration**) Fix selecting a destination from a source browse search page
- (**Migration**) Fix being able to migrate an entry to itself
- (**Migration**) Fix resuming migration when app is opened in multiple tabs
- (**Migration**) Fix showing "All source searches failed" error while the entry has a selected destination source or matches were found
- (**Migration**) Fix showing empty expanded "other matches" when selecting the only match
- (**Reader**) Fix scrollbar appearing with "fit to widt/height/screen" page scale mode and applied safe area insets
- (**Reader**) Fix wrongly positioned mobile progress bar current page indicator
- (**Reader**) Fix mobile progress bar previous/next chapter button visibility on hover and while disabled
- (**Reader**) Fix jumping back to the first page on window resize
- (**Reader**) Fix chapter not getting marked as read in continuous reading mode in case the last page is not big enough to get marked as the current page
- (**Reader**) Fix infinite scrolling sometimes not opening previous/next chapter
- (**Reader**) Fix infinite scroll immediately opening previous chapter with disabled transition page when opening reader
- (**Reader**) Fix preserving scroll position
- (**Reader**) Fix missing gap between chapters in continuous vertical and horizontal reading modes with disabled transition page
- (**Reader**) Fix desktop standard progress bar open/close transition with double page reading mode
- (**Browse**) Fix showing only nsfw sources in the browse source page when the "show nsfw" setting is disabled
- (**Browse**) Fix not being able to select some languages as an "allowed language" in some situations (e.g., browser native language "en-GB" prevented "English" from getting visually shown as enabled)
- (**Manga/Library**) Fix mark as read/unread option not being disabled for manga without any chapters
- (**Manga/Library**) Fix delete/download option not being disabled for manga without any chapters
- (**Library**) Fix showing outdated category item after removing non library manga from categories
- (**Source**) Fix changing configuration settings with multi option selection where a selected option does not exist anymore. (E.g. Komgas "Default libraries" setting, still having a library selected that has been deleted)
- (**Download**) Fix not respecting chapter list filters for downloads
- (**Download**) Fix showing outdated download info in for some chapter cards after clearing the download queue

### Translations

Feel free to translate the project on [Weblate](https://hosted.weblate.org/projects/suwayomi/suwayomi-webui/)

Thanks to everyone that contributed to the translation of this project.

#### Added

- Hebrew (by CyberMageIL)
- Greek (by Philip Prescott-Decie)
- Portuguese (by Silvery, Rodrigo Marques)

#### Updated

- Chinese (Simplified) (by 清水汐音, ZerOriSama)
- French (by Damien O'Neil, mrintrepide)
- German (by Constantin Piber)
- Spanish (by Tiago Centurion, IJCS, zeedif, Harold Marin Salazar)
- Korean (by jsyoon)

#### Removed (less than 75% translated)

- Italian (it) (71%)
- Japanese (ja) (69.7%)
- Chinese (Traditional) (zh-Hant) (74.9%)

### Contributors

Thanks to everyone that contributed to this release

@schroda, @github-actions[bot], @weblate, @cpiber, @CyberMageIL, @ONeithan, @tigce2, @imzekee0, @aizhimoran, @themaskedshell, @jburkh10, @Seanstoppable, @web-flow, @vtorres-t, @Daemonhellz, @96Angang, @matsuaa, @zeedif, @IJCS, @ZerOri, @presdec, @asqwas22, @mrintrepide, @leollo98, @Alexis-Silvery

## [20260509.01] (r3147) - 2026-05-09

### Fixed

- (**Navigation**) Fix obsolete extensions being included in the updatable extensions info
- (**Extensions**) Fix showing the uninstall button twice in the extension info page in case the extensions is obsolete and has a update at the same time
- (**Reader**) Fix changing reader layout settings from their default value to another causing the reader to break

### Contributors

Thanks to everyone that contributed to this release

@schroda

## [20260508.01] (r3136) - 2026-05-08

### Added

- (**Theme**) Add an option to save the dynamic color theme on the manga page as a custom theme
- (**WebUI Update**) Add an option to (partially) disable showing information when the webUI got updated
- (**Server Update**) Add an option to disable showing information when the server got updated
- (**Manga**) Add an option to include client data during migration
- (**Migrate**) Add bulk migration
- (**Reader**) Add an option to apply safe area paddings (e.g., top-notch, rounded corners)

### Changed

- (**General**) Preserve refresh token (UI Login) over sessions
- (**General**) Reduce base font size
- (**General**) Save selected app language on the server
- (**Theme**) Improve automatic theme background colors
- (**Theme**) Adjust "primary color" of dynamic color theme on manga pages
- (**Theme**) Increase max length of custom theme names to 32 (previously 16)
- (**Theme**) Change "pure black mode" paper background color to true black
- (**Library**) Improve library manga sorting
- (**Browse**) Merge languages filter of the sources and extensions into one
- (**Search**) Hide "pinned" sources button in global search in case no sources are pinned
- (**Extensions**) Show "obsolete" information more discretely with the "uninstall" action instead of grouping obsolete extensions at the top of the page
- (**Migration**) Mark all chapters as read up to the highest read chapter number. Previously matching chapter numbers got marked as read. E.g., Read up to chapter 250. The destination has a chapter 249.5 but the original source does not. Chapter 249.5 did not get marked as read.

### Fixed

- (**General**) Fix saving large client data on the server (e.g., custom source filters)
- (**General**) Fix clearing service worker image caches
- (**Library**) Fix total library size chip color in light mode
- (**Browse**) Fix missing pinned sources in the source language filter
- (**Browse**) Fix incorrectly showing "local source" source in the source language filter (the local source can't be disabled)
- (**Browse**) Fix language selection showing the default selected languages when the source/extension page was the first opened page
- (**Reader**) Fix page shift when toggling the "offset double spreads" setting (currently: enable: shift to the right; disable: shift to the left – now: inverted)
- (**Reader**) Fix "auto webtoon mode" detection for manga source languages other than english and the current selected language
- (**Reader**) Fix the reader transition page previous chapter scanlator name showing the chapter name instead of the scanlator name
- (**Reader**) Fix opening the previous/next chapter in the continuous horizontal mode with inverted reading direction
- (**Reader**) Fix scroll preservation in continuous horizontal mode with right to left reading direction
- (**Reader**) Fix mobile progress bar previous/next button not being clickable in single page chapters
- (**Reader**) Fix scroll position jumping on chapter resume in the continuous horizontal mode
- (**Reader**) Fix page load retry button in continuous reading modes
- (**Manga**) Fix dynamic manga page color theme not getting reset after leaving the manga page
- (**Download**) Fix "download ahead" option in the library for a single manga or in the manga page chapter list triggering downloads while there are already enough unread downloaded chapters

### Translations

Feel free to translate the project on [Weblate](https://hosted.weblate.org/projects/suwayomi/suwayomi-webui/)

Thanks to everyone that contributed to the translation of this project.

#### Added

- Arabic (by Elyan Voryn)
- Hungarian (by Roland Vezsenyi)
- Indonesian (by Arif Budiman)

#### Updated

- Chinese (Simplified) (by 清水汐音)
- Chinese (Traditional) (by plum7x)
- German (by Constantin Piber)
- Russian (by Sazuru, moron1717, Micka149)
- French (by Damien O'Neil)
- Polish (by AteX, UnknownSkyrimPasserby)
- Vietnamese (by Nguyễn Trung Đức)
- Japanese (by makoto)
- Spanish (by Alexis Cabrera)

#### Removed (less than 75% translated)

- Portuguese (Brazil) (63.9%)
- Portuguese (70.7%)
- Tamil (74.3%)
- Turkish (70.6%)

### Contributors

Thanks to everyone that contributed to this release

@schroda, @weblate, @CyberMageIL, @dejavui, @tomaioo, @github-actions[bot], @cpiber, @aizhimoran, @arifpedia, @mahranaka, @moron1717, @tonyganchev, @infyProductions, @Daemonhellz, @makoto326, @Sazuru, @UnknownSkyrimPasserby, @crnobog69, @aitiotekt, @KaceyKoo-gif, @Micka149, @Pysta, @plum7x, @Lordreis28, @ginocic, @JeanCPG97, @Bartuzen

## [20251230.01] (r2937) - 2025-12-30

### Added

- (**Navigation**) Show extension update information in app navigation
- (**General**) Add support for "ui login" authentication mode
- (**General**) Add support for hosting on subpaths
- (**Backup**) Add option to exclude specific data during backup creation
- (**Backup**) Add option to exclude specific data during backup restore
- (**Library**/**Manga**) Show chapter information on hover over continue reading button
- (**Settings**) Add KOReader sync settings
- (**Settings**) Add database settings
- (**Settings**) Add hikari connection pool database setting
- (**Settings**) Add OPDS CBZ MIME-Type setting
- (**Settings**) Add automatic backup data inclusion setting
- (**Settings**) Add "external image processing" settings for downloaded images
- (**Settings**) Add serve image processing settings
- (**Browse**) Add "open in webview" button in source browse page

### Changed

- (**General**) Improve loading of images
- (**Category**) Prevent creating categories without a name
- (**WebUI Update**) Do not require a forced page refresh when an update has been detected in case the app just got opened
- (**Manga**) Change "duplicate entry detected" dialog "show entry" button to be a link instead of a button
- (**Settings**) Move "Clear cache" setting to new "Images" setting page

### Fixed

- (**General**) Fix tooltips sometimes causing a layout shift
- (**General**) Fix back button under some specific conditions (e.g., `library category X` → `mange` → `reader` → `manga` → back button → `library`; should have opened `library category X`)
- (**Manga**) Fix failing migration with disabled "tracking" data
- (**Manga**) Fix showing private tracking option for trackers which do not support the option
- (**Manga**) Fix redirection to tracker settings in case no tracker is logged in
- (**Manga**) Fix closing the category select dialog after clicking edit/create button while adding an entry to the library
- (**Manga**) Fix "in library" button after clicking "show duplicate entry" in the "duplicate entry detected" dialog
- (**Library**) Fix showing incorrect info text for an empty category
- (**Browse**) Prevent infinite loading in case the whole source catalogue has been added to the library and the "hide entries in library" setting is enabled
- (**Browse**) Fix using incorrect native language name for some sources (e.g., different chinese languages (zh-hans, zh-hant, ...) were all showing the same native name)
- (**Reader**) Fix mouse drag scrolling inertia effect being locked at 60hz
- (**Reader**) Fix mouse cursor drift during drag scroll
- (**Reader**) Fix deletion of chapters while reading
- (**Reader**) Fix potential page loss (continuous horizontal mode window resize, reader width change, page scale change)
- (**Reader**) Fix current page detection in continuous horizontal mode with right-to-left reading mode
- (**Reader**) Fix occasionally jumping to random pages in continuous reading modes
- (**Extensions**) Fix handling obsolete extensions as updatable in case they are marked as having an available update
- (**Extensions**) Fix being unable to uninstall an extension that can be updated
- (**Theme**) Fix loading of fonts defined in themes
- (**Reader**) Fix broken scrolling in continuous horizontal reading mode

### Translations

Feel free to translate the project on [Weblate](https://hosted.weblate.org/projects/suwayomi/suwayomi-webui/)

Thanks to everyone that contributed to the translation of this project.

#### Added

- Russian (by Micka149)

#### Updated

- Tamil (by தமிழ்நேரம்)
- Polish (by UnknownSkyrimPasserby)
- Korean (by Kim KKAng, jun)
- Japanese (by marimo, 9811pc)
- Spanish (by zeedif, Clara Bujeda)
- Vietnamese (by Nguyễn Trung Đức)
- Chinese (Simplified) (by 清水汐音)
- Chinese (Traditional) (by plum7x)
- German (by Constantin Piber, Christian Heinrich)
- Portuguese (Brazil) (by Adrian Rodrigues)
- French (by mrintrepide)
- Italian (by Gino Cicatiello)
- Turkish (by Metin)

### Contributors

Thanks to everyone that contributed to this release

@schroda, @github-actions[bot], @weblate, @cpiber, @ginocic, @infyProductions, @Metincloup, @Micka149, @dejavui, @TheRay82, @plum7x, @aizhimoran, @zeedif, @AdrianRSouza, @ritma-bws, @CBujeda, @rogervc, @UnknownSkyrimPasserby, @mrintrepide, @q1114938967, @sksper1-stack, @renjfk, @Smileskun, @bornav, @9811pc, @imammansyur, @cho558, @marimo-nekomimi, @Dusky-dev

## [20250801.01] (r2717) - 2025-08-01

### Fixed

- (**General**) Fix white screen on page load

### Contributors

Thanks to everyone that contributed to this release

@schroda

## [20250731.01] (r2715) - 2025-07-31

### Added

- (**General**) Add support for the suwayomi WebView
- (**Settings**) Add new OPDS server settings
- (**Settings**) Add new "simple login" authentication setting
- (**Settings**) Add "download conversion" settings
- (**Reader**) Add option to change auto scroll direction by using the scroll backward/forward hotkeys while auto scrolling is active
- (**Manga**) Display score and total chapters, if available, in the tracker search results
- (**Manga**) Add support for private track bindings

### Fixed

- (**General**) Fix drag and drop on touch devices
- (**Reader**) Fix auto scrolling with static overlay
- (**Extensions**) Fix clicking on action button (install, uninstall, update, ...) opening the extension info page
- (**Manga**) Fix incorrect removal of some text wrapped in "<>" in the description and tracker search result summaries
- (**Settings**) Fix hidden "pure black mode" appearance setting
- (**Chapter**) Fix updating read status of already read chapters when using the mark previous as read option

### Translations

Feel free to translate the project on [Weblate](https://hosted.weblate.org/projects/suwayomi/suwayomi-webui/)

Thanks to everyone that contributed to the translation of this project.

#### Updated

- Vietnamese (by Nguyễn Trung Đức)
- Chinese (Simplified) (by 清水汐音)
- Japanese (by 9811pc)
- Polish (by UnknownSkyrimPasserby)
- German (by Constantin Piber)

### Contributors

Thanks to everyone that contributed to this release

@weblate, @cpiber, @EugeneCage, @dejavui, @UnknownSkyrimPasserby, @aizhimoran, @schroda, @9811pc, @AlirezaGh1993, @gianlucalauro, @junmusk, @JiPaix, @leollo98, @LycusCoder, @Sawadikhap, @yutthaphon, @Oxara, @Mamotromico, @plum7x, @jintaxi, @TamilNeram, @shirishsaxena

## [20250703.01] (r2643) - 2025-07-03

### Added

- (**Manga**) Add functionality to click on title/artist/author/genre to trigger library/source/global search
- (**Library**) Add option to perform current search globally
- (**Source**) Add option to disable sources of an extension
- (**Reader**) Add setting to apply chapter list filters
- (**Reader**) Support different languages for auto webtoon detection
- (**Reader**) Make settings dialog transparent while editing some settings
- (**Reader**) Add option to disable infinite chapter scrolling
- (**Reader**) Add option to diable showing transition pages
- (**Reader**) Add custom scroll amount
- (**Source**) Add functionality to pin sources at the top of the source list
- (**Global search**) Add options to show only searches for
    - pinned sources
    - all sources
    - sources with results
- (**Navigation**) Show download queue information in app navigation
- (**Chapter**) Show total missing chapters info on top of the chapter list
- (**Chapter**) Show missing chapters info between chapters in the chapter list

### Changed

- (**Manga**) Require confirmation before removing an entry from your library
- (**Chapter**) Require confirmation for the following actions
    - Download
        - Enqueue: bulk action for 300 or more chapters
        - Delete: single + bulk action
    - Bookmark removal: bulk action
    - Read status change: bulk action
- (**Chapter**) Save chapter list options on the server
- (**Chapter**) Hide chapter list actions while chapters are selected
- (**Chapter**) Clear selection after performing an action
- (**Extensions**) Make "All" language a selectable language (was forcibly enabled up until now)
- (**Extensions**) Remove language information from uninstalled extension items in list
- (**Source**) Remove language information from not pinned and last used source items in list
- (**Source**) Save "selected languages" on the server
- (**Browse**) Select users preferred languages (from the browser) and the "All" language by default
- (**Browse**) Show selected languages in filter dialog at the start
- (**Browse**) Save show nsfw setting on the server
- (**Browse**) Sort "All" language always at the start in source and extension list (in the filter option it gets sorted naturally)
- (**Browse**) Sort "Other" language always at the bottom in source and extension list (in the filter option it gets sorted naturally)
- (**Browse**) Sort "English" naturally (previously it was always placed at the start)
- (**Theme**) Style scrollbar only on devices that support hovering
- (**Appearance**) Save "app theme", "theme mode", "pure black mode" and "manga grid item width" on the server
- (**Download**) Rename desktop navigation menu item "Download queue" to "Downloads"
- (**Setting**) Prevent setting up basic auth with both an empty username and password. This is an issue on iOS whose native basic auth prompt disables the "login" button in case both fields are empty.

### Removed

- (**Source**) Remove "popular" button on source card

### Fixed

- (**General**) Fix custom long press causing native mobile long press menu to get opened
- (**General**) Fix refreshing data after importing a backup
- (**Reader**) Fix each key press triggering a keybind (example: "n" → next page, "ctrl+n" → next chapter - previously "ctrl+n" would have triggered both keybinds)
- (**Reader**) Fix weird jumpiness while changing pages via progress bar dragging on iOS
- (**Reader**) Fix resuming a chapter when selecting an already visible chapter (infinite scroll) from the chapter list
- (**Reader**) Fix continuous reading mode tap zone click scrolling aborting sometimes
- (**Reader**) Fix continuous reading mode window resize causing unintentional scroll position/current page preservation in some cases
- (**Reader**) Fix scrolling horizontally with trackpads
- (**WebUI Update**) Fix stable changelog url
- (**Global search**) Fix failed source searches getting sorted the same way as if they were successfull
- (**Extensions**) Fix link to repository setting in case no extensions are installed
- (**Manga**) Fix data not getting updated properly on a library update (e.g. unread chapter count didn't get updated in case new chapters were found)
- (**Manga**) Add option to click on artist/author to trigger library search
- (**Browse**) Fix browse not loading more pages in some cases after filtering/searching
- (**Chapter**) Fix range selection with active filters
- (**Download**) Fix downloads start/stop button not updating

### Translations

Feel free to translate the project on [Weblate](https://hosted.weblate.org/projects/suwayomi/suwayomi-webui/)

Thanks to everyone that contributed to the translation of this project.

#### Added

- Portuguese (Brazil) (by Psico, Jorge Adriano Cavalcante Alves)

#### Updated

- Chinese (Traditional) (by plum7x)
- Vietnamese (by Nguyễn Trung Đức)
- Italian (by xAizawa)
- Polish (by UnknownSkyrimPasserby)
- Chinese (Simplified) (by 清水汐音)
- Spanish (by LordTenebrous)
- Japanese (by 望月桂, adai liu, 9811pc, marimo)
- Tamil (by தமிழ்நேரம்)
- Portuguese (by qaugji, Psico, Zereef)
- French (by JP Brunache)
- German (by Constantin Piber)

### Contributors

Thanks to everyone that contributed to this release

@weblate, @9811pc, @cpiber, @yutthaphon, @dejavui, @UnknownSkyrimPasserby, @dpkass, @marimo-nekomimi, @TamilNeram, @aizhimoran, @schroda, @junmusk, @adriano1816, @Zereef, @plum7x, @FedericoRossiIT, @Well2333, @ketw09, @IDika31, @kosmik7, @letroll, @KrachDev, @MageSneaky, @Tankudoraiba, @tizio04, @xAizawa

## [1.5.1] (r2467) - 2025-04-07

### Fixed

- (**Server update**) Fix detection of available server update

### Translations

Feel free to translate the project on [Weblate](https://hosted.weblate.org/projects/suwayomi/suwayomi-webui/)

Thanks to everyone that contributed to the translation of this project.

#### Updated

- Polish (by UnknownSkyrimPasserby)

### Contributors

Thanks to everyone that contributed to this release

@schroda, @weblate, @UnknownSkyrimPasserby

## [1.5.0] (r2461) - 2025-04-05

> ### Required action
>
> - If you have installed the web app as a PWA you need to reinstall the app after it has been updated to the latest version

### Highlights

- Completely new reader
- Use predefined UI themes or create your own

### Added

- (**General**) Add labels to the navigation side bar icons
- (**General**) Add option to expand and collapse the navigation side bar
- (**General**) Update app styling
- (**General**) Use new suwayomi icon
- (**Settings**) Add log file rotation settings
- (**Themes**) Add different themes (settings > appearance)
- (**Themes**) Add option to create custom themes (settings > appearance)
- (**Themes**) Use dynamic theme colors on manga pages (settings > appearance)
- (**Source**) Sort sources by name
- (**Reader**) Completely new reader
    - New UI
    - Different default settings per reading mode
    - Tap zones ("right and left", kindle, edge, ...)
    - Page scale modes (original, width, height, ...)
    - New resume handling
        - From inside the reader
            - Open previous chapter: last page gets resumed
            - Open next chapter: first page gets resumed
            - Select specific chapter: first page gets resumed
        - From outside the reader
            - Open read chapter: first page gets resumed
            - Open unread chapter: last read page gets resumed
    - Mobile like mouse drag scrolling
    - Auto scrolling
    - Auto webtoon mode
    - Infinite scrolling
    - Transition page between chapters
    - Filter options for images
    - Customizable hotkeys
    - Customizable image pre-loading
        - Only pre-load n images
        - Important: For the double page mode n double pages get pre-loaded (e.g. pre-load 5 "images": up to 10 images will get pre-loaded)
    - Inform about missing chapters on chapter change
    - Inform about changing scanlator on chapter change
- (**History**) Add rudimentary history page
- (**Extensions**) Add option to configure extension source settings from extension page
- (**General**) Include actual error in snackbar
- (**General**) Add close button to snackbar
- (**Chapter**) Add more sort options for the chapter list (by chapter number and upload date)
- (**Settings**) List detected library manga duplicates by title before the ones detected by the description
- (**Settings**) Sort duplicated library manga by title
- (**Settings**) Add "system" mode to get the devices theme (light or dark mode)
- (**Settings**) Improve library duplicated entries detection performance
- (**Library**) Add option to trigger library update for specific category
- (**Library**) Add option to stop the global update by clicking the update button again (hover effect on desktop, on mobile an "X" is showing instead of the percentage)
- (**Library**) Add "has duplicate chapters" filter
- (**Library**) Add status filter (ongoing, finsihed, hiatus, ...)
- (**Library**) Add sort by total chapter count
- (**Library**) Save library options per category
- (**Library**) Add "started" filter
- (**Library**) Improved search
    - Include description, artist, author, source name
    - Do not require each genre to fully match a genre of a manga (e.g. "adv" will match "adventure" instead of having to search for "adventure")
    - Additionally try to compare by removing all non letter and number characters (e.g. "some title" will match "&some-"!title" instead having to search for "&some-"!title")
- (**Reader**) Add mouse wheel scrolling to horizontal mode
- (**Browse**) Remember last browse tab on back navigation
- (**Extensions**) Add option to update all updatable extensions
- (**Extensions**) Sort extensions by name
- (**Downloads**) Add retry button for failed downloads
- (**Migrate**) Add sort options for migratable sources (by source name, manga count; order ascending/descending)

### Changed

- (**General**) Introduce "More" page
    - Remove "Settings" from navigation bar
    - Remove "Downloads" from mobile navigation bar
- (**General**) Rename "Downloads" to "Download queue"
- (**Source**) Consider "Local source" to have language "Other". Up till now its langauge was called "Local source"
- (**Source**) Close the source configuration dialogs when clicking outside of the dialog or pressing "escape"
- (**Manga**) Copy manga title via icon button instead of long pressing title
- (**Manga**) Close the category selection dialog when clicking outside of the dialog or pressing "escape"
- (**Downloads**) Show download progress only in case chapter is currently downloading
- (**Browse**) Close the language selection dialog when clicking outside of the dialog or pressing "escape"
- (**Theme**) Rename "Device theme" to "Theme mode" (white/dark mode)
- (**Settings**) Move link to "Category settings" to "library settings" and "More" page

### Removed

- (**Settings**) Remove "graphql debug level" setting (was removed by the server)

### Fixed

- (**General**) Fix setting browser locale for used date library (some supported browser locales were not correctly detected)
- (**General**) Fix server subscriptions not updating to new server after changing the server address
- (**General**) Fix missing polyfill to support older browsers
- (**General**) Fix missing internationalization of "Local source"
- (**General**) Fix app not using all available space of screen on iOS (PWA needs to be deleted and installed again for the fix to take effect)
- (**General**) Fix mobile bottom bar navigation being behind iOS "home indicator"
- (**General**) Fix large error message from getting pushed outside the screen and being partially unviewable
- (**General**) Fix error "value.toString is not a function" caused by kaspersky
- (**General**) Fix sometimes registering double clicks on touch devices
- (**General**) Fix not respecting right safe area inset on iOS in horizontal rotation
- (**General**) Fix not respecting top safe area inset in the desktop nav bar on iOS
- (**General**) Fix app being uninstallable as a pwa with bathic auth enabled
- (**General**) Fix inferring server port in production to 4567 when webUI is served from 3000 and no specific server address is set in the settings
- (**General**) Fix potentially missing back button on some pages
- (**Settings**) Fix disabled webUI settings for flavors that are not "custom"
- (**Settings**) Fix detected library manga duplicates not being listed for a title in case they were already detected for a different title
- (**Settings**) Fix incorrectly showing an error message and not updating the UI when updating some settings for the first time
- (**Settings**) Fix unresponsive UI while checking for duplicated manga for a large library (settings > library > duplicates)
- (**Settings**) Fix not localized default device name
- (**Settings**) Fix unlimited (min/max value) number inputs in settings
- (**Settings**) Fix not showng error on language change failure
- (**Manga**) Fix continuing to migrate in case an error was thrown which lead to partial migrations
- (**Manga**) Fix manga not getting removed from categories on migraton in case setting is enabled
- (**Manga**) Fix outdated manga chapter information (e.g. unread, bookmark, downloaded count, ...) after updating its chapter list
- (**Manga**) Fix bound trackers not showing up after migration
- (**Manga**) Fix missing error message in case bound tracker information could not be refreshed
- (**Manga**) Fix migration from failing in case the target manga does not have any chapters
- (**Manga**) Fix showing an error on a manga refresh in case the manga does not have any chapters
- (**Manga**) Fix infinite loading on track search errors
- (**Manga**) Fix changing the status of a bound tracker
- (**Manga**) Fix unhandled line breaks in tracker search entry summaries
- (**Reader**) Fix handling of chapters without any pages
- (**Reader**) Fix scanlator name being included in readers chapter selection while there is only one scanlator for all chapters
- (**Reader**) Fix pages not loading for a corrupted downloaded chapter
- (**Reader**) Fix broken page retry button not doing anything for downloaded chapters
- (**Reader**) Fix horizontal reading mode having a vertical scrollbar
- (**Reader**) Fix blinking of pages in single and double page mode when opening the prev/next page
- (**Reader**) Fix blinking of pages in single and double page mode when opening the prev/next page in firefox
- (**Reader**) Fix some pages in double page mode from being rendered twice in some cases after a double spread page
- (**Reader**) Fix triggering downloading ahead for single page chapters
- (**Chapter**) Fix ASC and DESC sort of chapter list by chapter number (was switched: DESC instead of ASC and vice versa)
- (**Extensions**) Fix hidden extension action button (install, uninstall, ...) on smaller screens
- (**Library**) Fix showing continue read button for manga without available chapters
- (**Library**) Fix missing resume/continue read button in case latest chapter has been read and previous chapter was reuploaded
- (**Library**) Fix missing redirect ot tracker settings when clicking "track" action on a manga in case no tracker is bound to the manga and no tracker is currently logged in
- (**Library**) Fix library filter icon not always properly indicating that filters are active
- (**Library**) Fix incorrect library total size display
- (**Library**) Fix being unable to open category after re-ordering it
- (**Updates**) Fix sort order of chapters of same manga that have been fetched at the same time (previous: chapter number ascending - now: chapter number descending)
- (**Updates**) Fix missing error message in case chapter download could not be triggered
- (**Server update**) Fix dialog to inform about updated server version closing immediately
- (**Server update**) Fix dialog to inform about updated server version from never showing up
- (**WebUI update**) Fix dialog to inform about updated webUI version from never showing up
- (**Source**) Fix missing error message in case source configuration could not be changed
- (**Source**) Fix sorting of languages
- (**Source**) Fix infinite loading on source browse errors
- (**Source**) Fix not saving unsubmitted filters when saving a source search
- (**Source**) Fix losing saved applied filters from a saved search when opening a manga and going back to the source search
- (**Downloads**) Fix unresponsive UI while having a large download queue
- (**Downloads**) Fix download status not being shown while chapter is partially downloaded but not actively downloading
- (**Migrate**) Fix occasionally closing migration dialog while some sources are still searching
- (**Category**) Fix missing error message on category update/creation failure

### Translations

Feel free to translate the project on [Weblate](https://hosted.weblate.org/projects/suwayomi/suwayomi-webui/)

Thanks to everyone that contributed to the translation of this project.

#### Added

- Tamil (by தமிழ்நேரம்)
- Polish (by UnknownSkyrimPasserby)

#### Updated

- Chinese (Simplified) (by 清水汐音, Joshua Astray)
- Chinese (Traditional) (by plum7x, aaron mo)
- French (by Jean-Philippe ALLEGRO, Tycoon3819)
- German (by MK, Constantin Piber)
- Portuguese (by Leonardo de Macedo Sartorello, lucas Christofaro, Kaleb, Henrique)
- Russian (by Костин Ярослав (RikKos), Hajvk “Sqiqk” Lkaj)
- Spanish (by Fordas, Deleted User, zeedif)
- Turkish (by Oxara, m.a.tecik, Mustafa Değerli)
- Vietnamese (by Nguyễn Trung Đức, PandaKewt)

#### Removed (less than 75% translated)

- Arabic (ar) (71.7%)
- Bengali (bn) (1.8%)
- Gan (Traditional Han script) (gan-Hant) (0%)
- Indonesian (id) (22%)
- Italian (it) (69.4%)
- Japanese (ja) (56.8%)
- Korean (ko) (13%)
- Norwegian Bokmål (nb-NO) (1.3%)
- Swedish (sv) (2%)
- Ukrainian (uk) (54.9%)
- Cantonese (Traditional Han script) (yue-Hant) (0%)

### Contributors

Thanks to everyone that contributed to this release

@schroda, @weblate, @cpiber, @infyProductions, @leollo98, @dejavui, @UnknownSkyrimPasserby, @plum7x, @aizhimoran, @ykxkykx, @HanJoJ, @jicedtea, @Daviid-P, @kalebC, @TamilNeram, @Duoduo12138, @crystailx, @Banchon999, @jesusFx, @Runkandel, @lengzero, @tizio04, @zeedif, @Wybxc, @Mamotromico, @CladZo91, @senseimon1, @krizopraz, @mipo89-dev, @Robonau, @Meliodas-Sama, @991n1nd12, @RikCost, @JiPaix, @LycusCoder, @Oxara, @PandaKewt, @BrutuZ, @Yinr, @leqord, @RickyLam11, @Hada45, @gianlucalauro, @lucaschristofaro, @marimo-nekomimi

## [1.1.0] (r1689) - 2024-06-14

### Highlights

- Tracking support
- Different UI settings per device (e.g. reader settings)
- Save searches in source browse
- Chapter download selection improvement

### Added

- (**Internationalization**) Apply right to left styling for languages that are read right to left
- (**Library**) New setting to remove manga from categories when removing them from the library
- (**Library**) Filter library for manga that have bookmarked chapters
- (**Library**) Filter library for manga that have active track bindings for a tracker
- (**Browse**) Optionally hide in library manga from the results
- (**Browse**) Add/remove manga to/from the library directly on the source browse page
    - Via long press
    - Desktop only: click button which is shown while hovering a manga
- (**Browse**) When adding a manga to the library check for duplicates and show an info dialog
- (**Browse**) Added functionality to save searches (saved search name has a limit of 50 characters)
- (**Manga**) Added chapter list chapter menu action to open the chapter on the source site
- (**Manga**) Added tracking support
    - From manga page
    - From library
- (**Manga**) Copy manga title on long press in manga page
- (**Settings**) UI specific settings that are stored on the server are now saved per device (devices can be managed in the settings)
    - A device name is allowed to have 16 chars (a-Z, 0-9, -, \_) (e.g. "My_Phone-1")
    - Device specific settings
        - Reader
            - Default settings
            - Settings per manga
        - Download
            - Download ahead while reading
- (**Settings**) Added a setting to find all duplicated entries in the library (Settings > Library)
- (**Updates**) Clicking on the thumbnail of an update card will open the manga page of the chapter
- (**Server update**) Inform about server version updates
- (**WebUI update**) Check for and open a dialog to inform about an available webUI update (only in case the "automatic webUI updates" setting is disabled, can be disabled (Settings > WebUI))
- (**Backup**) Inform about not logged in trackers when importing a backup with tracking data
- (**General**) Added retry button in case of loading errors
- (**Library**) While adding a manga to the library the category selection dialog can be disabled without going to the settings (setting only gets changed when "ok" gets clicked)
- (**Library**) Manga options menu can be opened via long press
- (**Manga**) Option to delete downloaded chapters of a manga when migrating
- (**Manga**) Last used migration options (include chapters, categories, delete downloaded) are saved
- (**Chapter**) Chapters option menu can be opened via long press
- (**Chapter**) Download button now opens a menu to choose the number of chapters to download
    - Next unread chapter
    - Next 5, 10, 25 unread chapters
    - Download ahead (downloads the next n unread chapters in case not enough unread and undownloaded chapters exist - based on the "download ahead while reading" setting)
    - Unread chapters
    - All chapters
- (**List/Grid item selection**) Select/deselect range of items between last clicked and clicked item
    - Via long press
    - Desktop only: shift + left click
- (**Reader**) Show live preview of reader width changes
- (**Reader**) Preload pages in single page mode
- (**Reader**) Chapter titles in the chapter selection now include the
    - Chapter number
    - Chapter title
    - Scanlator in case the current chapter list includes more than one scanlator
- (**Server update**) Added option to disable checks for a new server version (Settings > Server)
- (**Server update**) Added the following options to the info dialog
    - Remind later: closing the info dialog via "close" won't open the dialog for one hour
    - Ignore: won't open the dialog again for the available version update, in case a new version gets available, the dialog will be shown again
- (**WebUI update**) On a successful update a dialog gets opened (no matter the current page) which
    - Informs about the update
    - Provides an option to open the changelog
    - Refreshes the tab on close

### Changed

- (**Library**) The category selection dialog is not shown when adding a manga to the library without having created categories
- (**Library**) The current library manga selection now gets unselected after triggering an action
- (**Manga**) The continue read/resume button now uses the first unread chapter as the resume point
- (**Download**) The download queue clear button is now always enabled

### Fixed

- (**General**) Fix white screen on older browsers
- (**General**) Fix old data still being shown after
    - Changing the server url
    - Successfully importing a backup
- (**General**) Fix basic authentication not working when the server is on a different domain
- (**General**) Fix server being slow/"unresponsive" when triggering a lot of image requests
    - Allow only 5 parallel image requests
    - Abort pending image requests once they are not needed anymore
- (**General**) Fix missing loading placeholders in some pages
- (**General**) Fix infinite loading placeholders in some pages
- (**General**) Fix back button loop when opening a page that has a depth greater than 2 as the initial page
- (**Reader**) Fix resuming the last read page of a chapter when opening the reader in the vertical or horizontal mode
- (**Reader**) Fix image loading placeholders not having a proper width in the horizontal mode
- (**Reader**) Fix duplicated chapters not getting marked as read in case the "skip duplicated chapters" setting is enabled
- (**Reader**) Fix losing initial scanlator for duplication detection after opening the previous/next chapter
- (**Reader**) Fix opening previous website when closing the reader when the reader was opened as the initial webUI page
- (**Backup**) Fix backup creation button opening a blank page instead of creating and downloading a backup
- (**Library**) Fix adding a manga to the default categories when adding it to the library without the category selection dialog
- (**Library**) Fix sort by "latest uploaded chapter" sorting by "latest fetched chapter" instead
- (**Manga**) Fix showing the migrate action in the manga page for a non-library manga on large screens
- (**Manga**) Fix opening the migration search page when clicking the back button after a successful migration
- (**Manga**) Fix "open source" button being clickable while the manga source url is not available
- (**Chapter**) Fix deleting a bookmarked chapter when manually marking a chapter as read while the setting is disabled
- (**Settings**) Fix SOCKS and basic auth settings not being editable while they are disabled
- (**Settings**) Fix empty app language selection
- (**Settings**) Fix empty server url in case it hasn't been set yet (will be shown as the current origin)
- (**Settings**) Fix accidental deletion of downloaded manga thumbnails when clearing the server cache
- (**Backup**) Fix navigation to install missing sources on a backup validation issue
- (**Manga grid**) Fix jittering/flickering of manga grid items

### Translations

Feel free to translate the project on [Weblate](https://hosted.weblate.org/projects/suwayomi/suwayomi-webui/)

Thanks to everyone that contributed to the translation of this project.

#### Added

- Norwegian Bokmål (by VR Kek)
- Swedish (by Alexander)
- Turkish (by Efe Devirgen)
- Russian (by Василий, Darkon Rabbit, yaki)
- Bengali (by Akhlak Ur Rahman)

#### Updated

- Chinese (Simplified) (by 清水汐音, Kouki Kitamura)
- Italian (by tizio04, Roberto Palmese)
- Japanese (by marimo, Siamese)
- Chinese (Traditional) (by plum7x, guohuageng)
- Ukrainian (by Danylo Gavrylenko)
- Spanish (by gallegonovato, Fordas)
- Portuguese (by Leonardo de Macedo Sartorello, Gabriel Severo)
- German (by Son of the Rocks)
- Vietnamese (by PandaKewt, Nguyễn Trung Đức)
- French (by Graham Morin)
- Indonesian (by Axel C)

### Contributors

Thanks to everyone that contributed to this release

@leollo98, @kiritsumafuyu, @marimo-nekomimi, @tizio04, @aizhimoran, @schroda, @akhlakurrahman1011, @xxx1SET1xxx, @jesusFx, @SySen04, @dejavui, @JoHena, @jintaxi, @okpo2188513, @axlchr12, @Lafrend, @EfeDevirgen, @HugoLeBoennec, @PandaKewt, @rpalmese, @ZerOri, @Xsrt251, @plum7x, @GR2066878693, @taos15, @Topru333, @chancez, @MageSneaky, @Azokul01, @gabrielssevero, @0QwQ0, @Rintan, @zyzz8520, @guohuageng

## [1.0.0] (r1411) - 2024-02-23

### Added

- (**General**) Added internationalization (help translating on [Weblate](https://hosted.weblate.org/projects/suwayomi/suwayomi-webui/))
- (**General**) Get notified when a new server version has been released
- (**General**) Manually check for new versions (server and webUI)
- (**Download**) Download ahead: automatically download next unread chapters while reading (requires the current and next chapters to be downloaded)
- (**Download**) Automatically delete downloaded chapters after reading
- (**Download**) Automatically delete downloaded chapters when manually marking them as read
- (**Download**) Prevent automatic deletion of bookmarked chapters
- (**Library**) Migrate manga between sources
- (**Library**) Improved library management (single and bulk actions)
    - Download
    - Delete
    - Mark as read
    - Mark as unread
    - Migrate (single action only)
    - Change categories
    - Remove from library
- (**Library**) Search by genre (`genre1, genre2 genre3, ...`, e.g.: `action, adventure, fantasy`)
- (**Library**) Sort options
    - By last read
    - By latest fetched chapter
    - By latest uploaded chapter
- (**Library**) Show number of manga in whole library and each category (these numbers are based on category manga and will include non library manga)
- (**Library**) Optional continue read button
- (**Reader**) Added new settings
    - Skip duplicate chapters (opens the previous/next chapter from the same scanlator as the current one if it exists)
    - Fit page to window
    - Scale small pages (only when "fit page to window" is enabled)
    - Reader width (only when "fit page to window" is disabled)
    - Double page mode: offset first page
- (**Reader**) Retry failed image requests button
- (**Settings**) Server settings can now be changed from the UI

### Fixed

- A lot (and added new ones for the future, lul)

### Translations

Feel free to translate the project on [Weblate](https://hosted.weblate.org/projects/suwayomi/suwayomi-webui/).

Thanks to everyone that contributed to the translation of this project.

#### Added

- Arabic (by abdelbasset jabrane, Bander AL-shreef)
- Chinese (Simplified) (by misaka10843, 蓝云Reyes, Nite07, 志明, ccms, 宮河ひより, 清水汐音, DevCoz)
- Chinese (Traditional) (by plum7x, 蓝云Reyes)
- French (by Nathan, Alexandre Journet, anvstin)
- German (by Fumo Vite)
- Indonesian (by Rafie Rafie)
- Italian (by Wip -Sama (Wip-Sama SmasterMega))
- Japanese (by Super Mario)
- Korean (by jun)
- Portuguese (by Shinzo wo name)
- Spanish (by gallegonovato, Yon, Fordas, Carlos Nahuel Morocho)
- Ukrainian (by Dan)
- Vietnamese (by xconkhi9x)

### Contributors

Thanks to everyone that contributed to this release

@schroda, @jesusFx, @QuietBlade, @anvstin, @guohuageng, @plum7x, @HiyoriTUK, @aizhimoran, @JiPaix, @Yuhyeong, @a18ccms, @chancez, @rickymcmuffin, @zmmx, @alexandrejournet, @ibaraki-douji, @nitezs, @misaka10843, @Becods, @skrewde, @xconkhi9x, @cnmorocho, @Wip-Sama, @Kefir2105, @RafieHardinur, @SuperMario229, @Alexandre-P-J, @AriaMoradi, @NathanBnm, @FumoVite, @JoHena, @bandysharif, @DevCoz, @comradekingu, @Zereef, @akabhirav

[unreleased]: https://github.com/suwayomi/suwayomi-webui/compare/v20260929.01...HEAD
[20260929.01]: https://github.com/suwayomi/suwayomi-webui/compare/v20260726.01...v20260929.01
[20260726.01]: https://github.com/suwayomi/suwayomi-webui/compare/v20260722.01...v20260726.01
[20260722.01]: https://github.com/suwayomi/suwayomi-webui/compare/v20260509.01...v20260722.01
[20260509.01]: https://github.com/suwayomi/suwayomi-webui/compare/v20260508.01...v20260509.01
[20260508.01]: https://github.com/suwayomi/suwayomi-webui/compare/v20251230.01...v20260508.01
[20251230.01]: https://github.com/suwayomi/suwayomi-webui/compare/v20250801.01...v20251230.01
[20250801.01]: https://github.com/suwayomi/suwayomi-webui/compare/v20250731.01...v20250801.01
[20250731.01]: https://github.com/suwayomi/suwayomi-webui/compare/v20250703.01...v20250731.01
[20250703.01]: https://github.com/suwayomi/suwayomi-webui/compare/v1.5.1...v20250703.01
[1.5.1]: https://github.com/suwayomi/suwayomi-webui/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/suwayomi/suwayomi-webui/compare/v1.1.0...v1.5.0
[1.1.0]: https://github.com/suwayomi/suwayomi-webui/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/suwayomi/suwayomi-webui/releases/tag/v1.0.0

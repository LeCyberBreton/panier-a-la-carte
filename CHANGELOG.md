# Changelog

All notable changes are listed here, newest first. Versions follow
MAJOR.MINOR.PATCH, and each one is a tag `vMAJOR.MINOR.PATCH`.

## [Unreleased]

## [0.11.2] - 2026-12-29

### Changed

- The "Privacy" page says that Cloudflare, the host, asks the browser to report the connections to
  the site that fail, what such a report holds and for how long the browser is asked to.

## [0.11.1] - 2026-12-25

### Added

- "Cook what I have left" is on the home page from the first day, before anyone is in the
  household, as long as dinners are planned.
- With nobody in the household, a dish chosen from the foods left asks for how many people, with
  "−" and "+" (DIS-06): what is missing, the recipe opened from "Tonight" and its cooking follow.
  Two at first, then the number of last time, which is in the backups; older backups still open.
  The first day still asks its questions. No database change.

### Changed

- "Send the list" shows its words next to its icon, the ones the other phone asks to tap.

## [0.11.0] - 2026-12-25

### Added

- The shopping list counts as in a shop: "1 onion", "1 lemon" or "1 bunch" instead of 75 g, 25 g
  or 5 g, for 56 foods that the menus or a recipe ask for (CRS-17). The weight stays behind the
  count: it is in the details of the item, and the prices, the updates and the exchanges between
  phones still use it. Above 10 pieces, without a usual weight, or typed by hand, a weight stays
  a weight. The usual weights come from the USDA table (Release 28, public domain), or are
  choices of the project. No change of the database nor of the shared lists.
- Several meals of a week can be deleted at once: "Delete meals", behind "More actions" on the
  menus, ticks them one by one, by day or for the whole week. The days past are folded, with the
  number of their meals that are ticked. The meals are listed and confirmed before they are
  deleted, and the deletion can be undone. The people, the times and the picnics of these meals
  stay; a meal that was to eat the leftovers of a deleted dish cooks it itself. No database
  change.
- 20 recipes, which makes 74. Ten French classics: pot-au-feu, beef bourguignon, veal
  blanquette, Basque chicken, spring lamb navarin, quiche lorraine, ratatouille, onion soup,
  Niçoise-style salad and green lentils with lardons. Ten quick dishes, prepared and cooked in
  under 20 minutes with fresh food and everyday condiments, such as steak in mustard sauce,
  trout with almonds or warm goat's cheese toasts.
- 16 foods, which makes 171 in the catalogue, now in version 0.7.0. For the recipes: mustard,
  wheat flour, white wine, veal, smoked lardons, tinned tuna and black olives. For the cheeses and
  desserts: brie, munster, cantal, beaufort, ossau-iraty, roquefort, bleu d'Auvergne, fromage
  blanc and apple compote; the saturated fat of these nine comes from the Ciqual table (Anses,
  2020), most of their FODMAP limits are not known, and the application says so. Lists also draw
  veal, lamb, trout, mackerel, lardons and tinned tuna.
- A list goes from one phone to another with a code on the screen, without a network, a server
  or an account, prices included. "Send the list" shows the code at once; a long list takes
  several, shown in turn. The other ways are under "Send another way" (JSN-50).
- "Receive a list" opens the camera and reads the code by itself. A list new here opens at once
  and can be undone until it is changed; for a list already here, the changes are shown first,
  then made with one button or line by line. Without a camera, the file and the text still work
  (JSN-51, FUS-40, FUS-41). The pictures of the camera are neither saved nor sent.
- "Keep the same list on two phones" explains the whole exchange, under the code and on a list
  just received: send, receive, change, then pass the list both ways. When the code keeps
  changing, a line says that it is normal (JSN-52).
- The aisles of a store follow the path walked in it (CRS-26 to CRS-28). The order the items
  are ticked in is noted while shopping; once the trip is over, the aisles are put in that
  order for the next one, and a line says so. An item fetched at the end does not move its
  aisle, and items all ticked at once teach nothing. An order set by hand stays: the
  application asks once whether to follow the path. "Stores" shows who sets the order, and
  moving an aisle takes it back. Nothing is learned without a chosen store. Database version
  18: the ticks of the trip and the last 8 trips of each store stay on the device, out of the
  backups and of the shared lists.
- "Cook what I have left", from the home page when nothing is planned tonight, and from the
  recipes: touch the drawings of the foods left at home, and the dishes that use them come, the
  most complete first, each with what is missing (DIS-01 to DIS-05). Foods to finish first can be
  told; a dish that takes more than an hour and a half comes after the others, unless it uses one
  of them. Allergies, diets, seasons and suspended recipes are respected, and a dish left out says
  why. What is missing goes to a list in one tap; "Cook tonight" makes the dish the dinner of
  today, and the list of the week does not buy it. Both can be undone. No quantity is tracked; the
  foods ticked last time are in the backups, and older backups still open. No database change.
- Drawings for more foods, on the lists too: courgette, pepper, squash, parsnip, cabbage,
  pak choi, spinach, chicory, radish, sweet potato, green beans, chicken, ham, pulses and
  tins.
- Cooking mode: "Cook", now the main action of a recipe, shows what to take out for the people
  chosen, then one step at a time in large letters. The times written in a step ("20 minutes")
  become timers to start with a touch, several at once; one that is over rings on the whole
  screen until it is stopped. The screen stays on, and a step can be read aloud, only with a
  voice of the device that works offline. The place in the recipe and its timers are found
  again if the phone closes the page. The phone may hold the bell back while the screen is off
  or another application is open: the screen then says since when the timer is over. The two
  choices of the mode are in the backups; older backups still open. No database change.
- A cheese and a dessert, a fruit, a yoghurt or a compote, with the dish of every lunch and dinner
  (MEN-34), also when the dish is chosen by hand on the menus, but not with "Cook tonight". They
  follow the season and the needs of each guest, and a week uses few different ones. The week
  names them, the shopping list buys them, and each can be changed or taken out in "More choices".
  Weeks already filled only change when their meals are proposed again.
- "Settings" chooses the cheeses: soft, hard or blue; cow, goat or sheep, each to untick
  (MEN-35), or no cheese at all (MEN-36). An ingredient of one's own has a category, cheese,
  yoghurt, fruit or other dessert, so that the menus can propose it (CAT-08). All this is in
  the backups; older backups still open, but an older version of the application refuses a
  backup whose menus hold a cheese or a dessert. No database change.
- "Help" on three more pages: "What I have left", "Receive a list" and the cooking mode. It is
  also under the picture of the camera, which it closes to show the page. In the cooking mode, it
  is there before the first step, so that no timer rings behind it.

### Changed

- The recipe opened from "Tonight" or from a meal of the menus comes for those who eat it, each
  with their portion and the leftovers counted, like the shopping list; so does its cooking
  (REC-30). It used to come for the servings it is written for.
- The sheet of a recipe shows its allergens, then the ingredients and the steps; its other
  labels and their explanation come after.
- The complements of the balance (fruit, dairy products, nuts) go to breakfast and snack time
  only: lunch and dinner have their dessert.
- "Receive a list" moved from "More" to the shopping lists.
- The site may now ask for the camera, for itself only (`Permissions-Policy`).

### Fixed

- The same item added on two phones no longer grows each time the list is passed from one to
  the other: each quantity is counted once. From then on the two lines are one: the latest
  change wins, and ticking it on a phone ticks it on the other (FUS-42, FUS-43).
- A meal whose dish was taken out no longer puts what went with it on the shopping list.
- At the end of a trip with items left, "Replaced" is under the name of the item, which is no
  longer cut. The form of an ingredient of one's own names its units in full.
- Oranges, pears and more cheeses have a drawing of their own, instead of a lemon, an apple or
  the drawing of the aisle.

## [0.10.0] - 2026-12-24

### Added

- "Meals to plan", behind "Meals planned" on the menus and before a week is prepared: an
  unticked meal, such as the breakfasts or the snacks, no longer shows in any week, is not
  filled and buys nothing. Its dishes are kept and come back when it is ticked again; a meal
  that was to eat its leftovers cooks the dish itself (MEN-32). The choice is in the backups;
  older backups still open. No database change.
- Pages "Legal notice" and "Privacy", in French and English, linked at the bottom of every
  screen except the in-store mode. The contact address comes from the variable
  `CONTACT_EMAIL` when the site is built (CFW-024).
- While an article is typed, on a list or in a store, a few foods of the catalogue are
  offered to touch; choosing one is never required (CRS-15).
- An article named like an ingredient is linked to it, so that "to watch" shows on it
  (JRN-36).
- On the first screen of each page, a swipe across changes page: towards the left the next
  page of the bottom bar, towards the right the one before (UX-08). A swipe from the very edge
  stays the phone's "back" gesture; lists, recipes and fields keep their own gestures; the
  bottom bar still works as before.
- Items are added on a screen of their own, with no need for the keyboard (SIM-03, CRS-16).
  Touching a drawing adds the item, another touch one more, and the number shows on the
  drawing. In the only field, a whole phrase can be typed or dictated to the keyboard of the
  phone, "two kilos of apples, some milk and six eggs": it is cut into items on the device,
  in French or English, shown to be corrected, then added at once. The application itself
  never uses the microphone. What was just added can be undone.
- Each meal of the week says whether its recipe suits everyone, or who to check for:
  "Check for: Lou" (SIM-19).
- The sheet of a recipe asks for how many people, with "−" and "+", and every quantity
  follows. "Add to the menu", its main action, asks for a day and a meal, then opens that
  meal with the recipe found, to choose with the usual checks.
- The catalogue of ingredients shows the letters A to Z between the names while browsing.
- Each shopping item shows a drawing (carrot, bread, milk, eggs…) found from its name, in
  French or English; an unknown item shows the drawing of its aisle (SIM-01, SIM-02). An
  everyday item added by hand also goes to its usual aisle.
- Nine everyday items, or the recurring ones first, are offered as drawings (SIM-03).
- Each list says in words what is left to buy, with a bar: "7 items left to get", "All done"
  (SIM-04), on the lists and on the list itself.
- A sentence under the title of each main page says what the page is for (SIM-10).
- The catalogue covers the 100 raw foods most eaten in Europe, ranked from the FAOSTAT food
  supply of 2023 (supply utilization accounts, fish from the food balances), with the 91
  ingredients already there counted: 64 are added, 155 in all (catalogue 0.4.0). Fruit,
  vegetables, fresh meat and offal, fish and seafood, milk of goat and sheep, dry pulses,
  grains and nuts. Their excess fructose, lactose and saturated fat come from Ciqual 2020;
  the other FODMAP groups stay unknown, so these foods show "Not checked yet".
- A setting "Note prices while shopping", in the household settings and in the menu of the
  in-store mode: turned off, ticking an item asks nothing, and its price can be added later
  from "Add a price" (ALG-03, ALG-04). On by default.

- Sections that fold remember whether they were left open, screen by screen, on the device
  and in its backups (LIS-06).
- The page of the shopping lists has a "Help" button and a four-step guided tour.
- In store, a tap anywhere on an item's row ticks it, with a very short vibration where the
  phone allows it.

### Changed

- Text enlarged to 200 % is easier to read on a phone: names and dishes take the whole
  width, a long word is cut between two syllables, and no French line starts with "?" or ":"
  (ACC-04). The list in store, the home page, the household and the sheets of the foods no
  longer break words or run out of the screen.
- Plainer words: "4 pieces" instead of "4 piece(s)", "Finished lists", "Choose other times",
  "Another dish, without a recipe". Names start with a capital in store, in the drive mode
  and in titles. In store, the bar shows once a first item is taken.
- The menus are shorter to read (A15). Each day is a card, each meal one line: "Lunch" or
  "Dinner", and the dish. "Check for: Lou" shows only when there is something to check, and
  "Choose a dish" marks an empty meal. "Meals planned: lunch, dinner" opens the meals to
  plan; another week, the times and the leftovers are behind "⋯".
- The screen of a meal starts with its dish, "Recipe" and "Take out", then three other ideas
  to choose in one touch, who is eating, and "No meal", which keeps the dish for "Put this
  meal back". The rest is under "More choices": search a dish, keep it, picnic, free meal,
  leftovers, side items, times. The tour of the menus is offered again.
- The first day asks two questions, with nothing to write: "How many are you?", with "−" and
  "+", and "Which meals?". "An allergy?" keeps what is ticked out of the menus, for everyone.
  "See my menus" then gives the week, "Menus ready!", and one more tap its list, "List
  ready!". The people are called "Person 1", "Person 2"; they are renamed and completed in the
  household. A week prepared while nobody was there is taken up with them.
- The application opens on a home page: the week in three steps, menus, list and shopping,
  where only the next one has a button. Under it, tonight's dinner opens its recipe, and
  "Make a list without menus" opens a list in one tap, with no name to type. Once the menus
  of the week after have begun and nothing of this week is left to buy, the page looks at
  that week. "Shopping done!" shows there, and stays until the week is over.
- The bottom bar is now Home, Menus, Shopping, Recipes and More. "More" gathers what is used
  now and then, one tile each: household, journal, prices and spending, foods, stores,
  receiving a list, backup and settings; "About" is at its end. Swiping follows the new order.
  Old addresses still work.
- "New list" creates a list at once, called "My list"; it can be renamed. Each list has its
  own "Start shopping". The tour of the lists is offered again, and the home page has its own.
- The end of the shopping is plain (CRS-52). After the last tick, "All done!" fills the
  screen, with "I have paid" and "I forgot something". When items are left, "Finish" lists
  them once: keep them for next time, in a list of their own, forget them, or say what
  replaces them; "Not found" is no longer on every row. The total paid is optional, there or
  later from "Shopping done!" and from the closed list, and "Undo" brings the whole trip back.
- In the menus, "Make the shopping list" is always in sight once a dish is chosen, even with
  meals still to pick, and makes the list in one tap, without a screen in between. The days
  already past are left out (MEN-30, SIM-12).
- The foods always at home are named in one line on the list, "Already at home?", to add
  those that ran out. "Always at home" is set on an item of the list (CRS-03).
- A shopping list is shorter to read: one line per item, with its drawing, its name and its
  quantity, under the name of its aisle on a band of colour. Touching the line opens its
  meals, its cheapest store known and what can be changed (LIS-01, CRS-05, CRS-25).
- Under the title of a list, two icons replace the blocks at the bottom: sending the list,
  and "⋯" for renaming, closing, the drive mode and the stores (LIS-03). The progress bar
  shows once a first item is dealt with; until then, the items are counted.
- In store, ticking an item no longer opens a window for its price: a quiet line at the
  bottom names the item, with "Price" and "Undo", and can be left alone. The next tick takes
  its place; with "Note prices while shopping" turned off, it does not show (REF-16).
- The code is now under the GNU AGPL v3.0 licence, instead of PolyForm Noncommercial 1.0.0, so
  that the source code can be published. The project's texts and recipes stay under CC BY-NC-SA 4.0.
- A person is deleted from the panel that changes it, away from everyday taps.
- "Start shopping" shows once the list has an item.
- On the recipes, the search comes first; "Ask an AI assistant" and "Save or restore" are
  under "More actions".
- On the menus, the times of a day are read in its detail, reached from "More choices" on
  any of its meals, and a line stays under a day only when it has its own times or is a free day.
- The look follows the "Simplified" mockups: a bottom bar that floats, with the current page
  on a chip; the "Help" button beside the title; cards for lists, days, recipes, people,
  ingredients and settings; folded sections in a card with the word "Show" and an arrow;
  ways back named by their destination on every screen; pills for nearby screens, such as
  the week before and after.
- One main action at the bottom of a screen, within reach of the thumb (SIM-12): "New
  list", "Start shopping", "New recipe", and on the menus "Pick the missing meals", then
  "Make the shopping list" once every meal is chosen. A new list is named in a sheet.
- The fields to add an item, or a person, are folded under one dashed button, open at once
  on an empty list.
- Each meal of the week is one line that leads to it, with a drawing of the meal; the sheet
  of a recipe shows its ingredients, steps and other details in cards.
- The offer of a new version, and the notice when offline support fails, sit in a band at the
  top of the screen, in view on every page.
- The guided tour of each page opens from a "Help" button at the top (SIM-11); the six tours
  are offered again (VIS-10). Nothing is changed in the data.
- In-store mode: plain ground, what is left in big words with an encouragement, one sentence
  that says what to do, large boxes on the right and a written "Not found" button (SIM-05,
  SIM-06). The main action of a list is "Start shopping".
- A list keeps one button per item, "Edit"; marking an item as often bought and deleting it
  are offered while it is edited. Renaming, closing and the drive mode wait under "More
  options".
- Plain words in both languages (3.15 lexicon): "Pick the missing meals", "Keep this dish",
  "Who is eating?", "Known source", "Note how I feel", "Bloated tummy", "What comes up
  often", "FODMAP ↓" (read "Low in FODMAP"), a price word after "€€". Running text is 17 px
  at the usual size of the system (SIM-14). No database change.
- Guided tours start from "Help" only: nothing is offered inside the page; a dot marks a tour
  not seen yet, and one message, once for the whole app, says where the tours are (ALG-01,
  ALG-02).
- The price sheet puts the price first, with the number pad, the quantity and the unit of
  the list; the brand, "Sold by weight" and the discount wait under "More details". For a
  known product, "Same price" comes first, without a keyboard (ALG-05 to ALG-07).
- In-store mode is lighter: close, the list and a menu on one line; the sentence that says
  what to do until the first tick only; no message after a tick and no cheering line; the
  total once a price is known, shortened; "Not found" beside the quantity; a "+" opens the
  quick add, so that "Go to the till" stays the one main action (P1 to P7).
- The week of menus is named in one line between two arrows; the time per day, the leftovers
  and another week wait under "More actions" (P10). A new list opens at once (P12). An open
  add panel reads as the heading of its fields, with "Hide" (P11).
- The household lists its people, then one line each for Settings, Stores, Backup and About,
  each on its own screen; theme and background are chosen side by side (P13).
- Plainer words: people rather than guests, minutes and units written in full, a share of
  an adult rather than "portion 1", empty screens without "above" (SIM-07, SIM-18).

### Fixed

- In store, the "Not found" buttons no longer show over the top of the screen nor over
  "Go to the till" at the bottom.
- Two quick taps on a button create one thing, not two: a week, its list and the update of that
  list, a list, an item added in store, a price, a checkout, a recipe or its copy, an
  ingredient, a replacement, an entry of the journal. A backup or a list received is applied
  once, so that it can still be undone, and a person renamed keeps the new name.
- The items of a list made at once keep their order within an aisle: the list of a week as it
  was shown before being made, and what a drive did not deliver as in its list (MEN-30, CRS-43).
- An article typed by hand goes to the aisle of the catalogue ingredient of the same name,
  such as "poivron" under fruit and vegetables, instead of "Unsorted" (CRS-22).
- The portion of a person of the household is written in the language of the app, such as "0,6"
  in French and "0.6" in English, whatever the language of the phone or the computer.
- A screen no longer goes back to older data when a slow read ends after a more recent one: the
  list already made from a week, for example, is no longer missed.
- Changes made one right after the other are all kept: the times of a day, a date or a meal, the
  copy of the times of a day, and the leftovers wanted when the meals are picked (MEN-01, MEN-03,
  MEN-05, MEN-24).
- Two boxes ticked one right after the other are both kept: the allergies, the diets and the other
  needs of a person, the guests and complements of a meal, the foods always in stock, and the
  recipes of the project suspended (FOY-10 to FOY-15, MEN-10, CRS-03, SUS-01).

## [0.9.0] - 2026-12-11

### Added

- A check of the weight of the first download (under 2 MB, NF-05), run by the continuous
  integration after the build.

### Changed

- The six guided tours (shopping list, catalogue, recipes, menus, journal, backup) are offered
  again to those who saw or refused them (VIS-10), and their texts mention the folded past
  days, the message with "Undo" and the list read twenty at a time. Nothing is changed in the
  data.
- Text enlarged to 200 % without loss of function (ACC-04): the bar at the bottom scrolls
  sideways and keeps the current page in view, and the times of a day, the catalogue rows and
  the portion trial no longer run out of the screen. The empty recipe, journal and household
  lists now name the button that starts them. No database change.
- Same verbs for the same actions in both languages: in English, deleting a person, a list or
  a store now says "Delete" like everywhere else, and "Undo the deletion" is the one wording
  for every undo; taking something out of a group or a form stays "Remove". A test keeps the
  two languages in step.
- Failures say what to do: a read that failed asks to reload the page, a change that failed
  to try again, a file that could not be read to choose it again, a restore or a merge that
  failed to try again or to choose another file. No database change.
- Filling or proposing another week of menus now says what it did ("12 meals proposed", or
  "No meal changed") and offers "Undo", which puts the week back as it was, locks included.
  The message goes when the week is opened again. No database change.
- Needs of a person: the fourteen allergies are folded under "Allergies: 2 chosen" (or
  "none"), open on request; the warning that the application does not guarantee the absence
  of an allergen stays shown. Times per day: the preparation and cooking limits of a day sit
  side by side. Both screens are about a fifth to a quarter shorter. No database change.
- Shopping list of a week, two levels of reading: "Create the list" comes first, and for each
  item the meals it is for and the buttons to move it to or from the stock are under a line
  "For 3 meals" that opens on request. The screen is about a fifth shorter. No database
  change.
- Week of menus, two levels of reading: the days already past are folded under "Past days",
  and the option of leftovers to propose is folded under its title, the buttons to fill the
  week staying shown. A week wholly past, or to come, shows all its days. Both folds stay
  open while the tour of the menus runs. The screen is about 45 % shorter in the middle of
  the week. No database change.
- Recipes and ingredient catalogue, two levels of reading: the first twenty are shown, and a
  button "Show more" gives the next twenty, with how many are left. A search narrows the whole
  list first, so nothing found is out of reach. The recipe list is half as long, the
  catalogue a third, and the button to add an ingredient is no longer at the end of a
  hundred lines. No database change.
- Household screen, two levels of reading: the settings of the prices and the budget, the
  restore of a backup and the sources of the data are folded under their title and open on
  request; the notice that the values are not validated by a health professional stays
  shown. The restore stays open while the backup tour runs. The screen is about 40 % shorter.
  A new foldable section is available to the other screens. No database change.
- A backup made without the journal now also leaves out, for each person, the personal
  symptoms, the foods "to watch" and the foods ignored. Restoring such a file keeps those of
  the device, merging or replacing. The foods "to avoid" stay: they are triggers, part of the
  criteria of the person. No database change.

### Not yet

- The "Health filters" tour, the variant of a recipe for a person and the last steps of lot 5
  wait for the decision on unknown FODMAP contents; the first version, 1.0.0, comes after it.
  The guided reintroduction assistant comes after the first version.

## [0.8.0] - 2026-12-11

### Added

- Journal of symptoms, a tab of its own: an entry for a person of the household, now by
  default, with pain, bloating and gas from 0 to 10, the transit on the Bristol scale and
  a note. Nothing is noted until chosen, and a zero is not "not noted". The entries show
  day by day, the latest first, and can be changed or deleted, with an undo. A link says
  when to see a doctor. The application draws no conclusion. Database version 17.
- Personal symptoms of each person in the journal: created, renamed, hidden or shown from
  the entry form, and scored from 0 to 10 like the others. A hidden symptom is no longer
  offered but stays in past entries. They are part of the backup. No database change.
- Meals linked to a journal entry: the meals planned in the 24 hours before a new entry, for
  a person who was a guest, are offered marked as eaten. Each can be set to skipped, or to
  changed with what was eaten instead. Saving confirms them. The entry keeps the dish name
  and its ingredients, so changing the menu later does not change it. The list shows how
  many meals were linked. They are part of the backup. No database change.
- Landmarks of the journal: a "Landmarks" screen shows, for each person and food, in how many
  meals eaten before a symptom noted at 1 or more it appears, the mean of the highest score,
  and how many meals before an entry with all symptoms at 0. The rule is written on the
  screen and is fixed; the transit and the pantry foods are not counted. At three meals, a
  quiet line in the journal offers to see the meals, to classify the food "to watch" or "to
  avoid" (a precise trigger, left out of the menus), or to ignore it, which brings it back
  after three more meals. Nothing is classed without the user. One switch in Household turns
  the landmarks off. A landmark is not a diagnosis. No database change.
- Journal and backup: a box "Include the journal in the backup", checked, with a warning
  that it holds health information. A file made without the journal leaves the journal of
  the device as it is when restored, even when everything else is replaced. The journal is
  never in a shared list or in the recipe backup.
- Delete the whole journal, after a confirmation that says it is for good: every entry is
  emptied of its scores, meals and note, and marked deleted so that an older file does not
  bring it back.
- Foods "to watch": a meal of the menu that holds a food a guest keeps to watch says so, with
  the name of the person; the matching item of the shopping list too. They only signal:
  nothing is left out of the menu or the list. They go with the landmarks switch.
- A hand-drawn background for the journal (a notebook beside the upper body and its digestive
  system, no face), in the colour of the theme like the others, and a guided tour of the
  journal in six steps (an entry, the linked meals, the days, the landmarks, the backup and
  deletion, a reminder that a landmark is not a medical opinion). The tour changes no data.
  No database change.

### Not yet

- The readability and ergonomics review, the finishing touches and the guided tours taken up
  again come with lot 8, the last of the first version.

## [0.7.0] - 2026-12-10

### Added

- Running total in the store mode, under the items left: the prices noted, discount
  deducted, in whole cents. It says how many taken items have no price, which makes it
  partial, and counts the last price of the same article in this store as an estimate.
- Till, from the store mode: the amount paid and an optional discount on the total, for
  the items taken and not yet paid in this store. Within the difference accepted (1 € by
  default, set on the household screen), the checkout is kept, and the list is closed
  when nothing is left to buy, with an undo. Beyond it, or on a partial total, the
  screen says so and keeps the checkout on demand. Database version 16.
- Receipt check, from the till: each line expected, with its price, matches by default
  and can be marked as charged several times, at another price, or missing; lines of
  the receipt that were not bought can be added. The screen says how much of the
  difference the anomalies explain and what is left, gives a summary to show or copy
  for the desk of the store, and once saved, a price read on the receipt becomes the
  last price known, from the receipt.
- Spending by week in Products and prices, for the store shown or all of them: the amounts
  paid at the till, or else the prices noted for the items taken, flagged; a week with
  items taken without a price is partial. Each week is compared with the one before; the
  last four weeks are shown, then more on demand.
- Illustrated background of the receipt check: a checkout belt with a few groceries and the
  separator bar, and the payment terminal printing the receipt.
- Illustrated backgrounds, drawn for the project: a wicker basket of market produce for
  shopping, cooked dishes on a laid table for menus, a cutting board, utensils and an
  open recipe book for recipes, the family table seen from above for the household, a
  card index box with a card per food for the ingredient catalogue, a receipt, a scale,
  a banknote and coins for prices, and a shelf of preserve jars for the backup of
  recipes. Each one is a scene in the tones of the theme, where nearer objects hide
  those behind, in light and dark, at the bottom of the screen and subtle by default;
  the store mode stays plain. A halo of the page colour around the letters keeps every
  text readable where it crosses the drawing.
- Setting of the illustrated background, in the household settings: normal, subtle or none
  for a plain screen. Subtle by default; the choice is kept on the device and in the
  backups, and the store mode always stays plain.

### Not yet

- Reading a receipt from a photo, charts of the spending over time, and multi-buy or
  loyalty-card offers worked out at the till come after the first complete version.
- The meal journal comes with lot 7; the readability and ergonomics review, the finishing
  touches and the guided tours taken up again come with the rest of lot 8.

## [0.6.0] - 2026-12-10

### Added

- Visual theme, soft and organic style: design tokens for colours, type, spacing,
  shapes and motion, in a light and a dark theme that follow the system. The page
  background, text colour and focus ring use them. A check refuses a colour pair that is
  too weak to read and any new hard-coded value in a style sheet; the screens written
  before the theme are listed in a baseline that can only go down.
- Icons: one Icon component, at the size and stroke of the theme, for the icons of the
  Lucide library (ISC licence) and for icons drawn for the project: verdicts with an
  outline of their own, aisles, recipe marks and stores. An icon next to a word is hidden
  from screen readers; an icon alone carries its own name. Only the icons in use are
  shipped, and the library can only be reached through the Icon component.
- Common components of the theme: button, card and link card, tag, field with its hint or
  error, empty state, notice, bottom bar; the sheet takes the theme. Buttons, fields,
  links, headings and check boxes of every screen now have the look of the theme.

### Changed

- The bottom bar shows an icon above each word. The list screen opens with cards for
  prices and ingredients, says it is empty with an illustrated message, and asks for a
  name with a field and a main button; the undo message and the missing name are shown
  as notices.
- Every screen now uses the tokens of the theme only: spacing, sizes of text, radii and
  colours. Separators, boxes and notes take the colours of the theme in light and dark,
  and the store mode uses the accent colour. The list of hard-coded values left in the
  style sheets is now empty, so the check refuses any new one.
- The signs used as icons (stars, ticks, crosses, price changes, confidence, verdicts,
  received lines) are now icons of the set.

### Fixed

- Licences of the shipped libraries: the build now writes `licences.txt`, with the licence
  text of every library the application ships and the NOTICE of Dexie (Apache-2.0), which
  the minified code no longer carried. The about section gives the licences of the project
  and links this file, also available offline.

### Not yet

- The illustrated background of each page, the readability and ergonomics work, and the
  icons of aisles, stores and recipe marks on the screens come with lot 8.
- What 0.5.0 listed as not yet, on guests with different needs and on unknown FODMAP
  contents, still applies.

## [0.5.0] - 2026-12-09

### Added

- People of the household, on the household page: a name or a nickname is enough to add a
  member or a guest; an age band (11 years and over, 4 to 10, under 4) proposes the portion
  (1, 0.6, 0.3), which can be changed. People can be renamed and removed, with an undo,
  and go into the full backup. Database version 13.
- Needs of each person, on a screen of their own: a status for each FODMAP sub-group
  (tolerated, moderate, limit) with an elimination preset that limits all six, the 14
  allergens to declare in the European Union and others in words, a diet (vegetarian,
  vegan, no pork, no alcohol, other in words), and a preference for less saturated fat.
  They stay on the device and in its backups. Database version 14.
- On the same screen, precise triggers and disliked foods ("avoid" or "never"), chosen
  in the catalogue. On the household page, the budget of the household, from 1 to 3 like
  the cost of a recipe, or none.
- Menus, in the navigation bar: a week from Monday with its 28 meals, prepared when asked
  with the members of the household at each one; the week before and after. Each meal
  sets its guests, a picnic, no meal, or a free meal in words. Time per day: the longest
  preparation and cooking of each day, or no limit (20 and 60 minutes on weekdays, 60
  and no limit on Sunday at first), copied from one day to others. Database version 15.
- A date of a week can be a free day, with the times of Sunday, or have times of its own;
  a meal can have times of its own too. A meal takes its own times, then those of its
  date, then those of its day of the week.
- Generation of the menus: "Fill the empty meals" and "Propose another week" put recipes
  in the meals, from the same data and seed always the same. A recipe fits a meal when it
  is of that meal, active or to try, in season, within its times, portable for a picnic,
  and suits every guest: allergies (an allergen not given counts as present), diet,
  triggers, foods "never", and FODMAPs worked out on the guest's portion. A dish comes
  once a week at lunch and dinner, four times at breakfast and snack. On a meal: its
  recipe, a lock against the generation, take it out, three other choices, or why no
  recipe suits it. A recipe to try, or now longer than its meal allows, is pointed out.
- 12 more project recipes, 54 in all, many for autumn and winter: squash, parsnip, endive,
  cabbage, sweet potato, turnip and slow-cooked beef; 8 more ingredients. The catalogue
  version is 0.3.5.
- Ranking of the menus: among the recipes that suit a meal, the generation draws from the
  best ranked ones, and the three other choices come best first. A main ingredient already
  in the week, a food "to avoid" for a guest, more saturated fat for a guest who prefers
  less, and a cost above the budget put a recipe lower; a guideline the week still lacks
  (fish, oily fish, legumes, wholegrain, vegetables) puts it higher, and a maximum of meat
  it would pass puts it lower. Sharing fresh foods with the week helps a little. These are
  preferences: they never exclude.
- Leftovers: a lunch or a dinner can be served the leftovers of a lunch or a dinner of the
  same day or of the two days before, chosen on the meal and stopped there. The meal cooked
  for them says so, and its recipe must suit their guests too. The week sets how many meals
  of leftovers the generation proposes, from 0 to 7, a dinner eaten again at lunch the next
  day first; those chosen by hand stay.
- Complements of the balance: the generation adds fruit, a dairy product or nuts to the
  meals they go with, as many portions as the week still lacks for an adult, one of each
  kind a meal at most, each suited to every guest. They show on the meal and in the week,
  and can be unticked; an unticked one no longer counts.
- Choice by hand: on a meal, any recipe of that meal can be searched and chosen, then
  locked. An allergy of a guest refuses it while the guest is there; a diet, a trigger or a
  limit asks to confirm, naming the guest; the rest (times, season, picnic, foods to avoid
  or "never", repetition, budget) is allowed and pointed out. The recipe of a meal is
  checked again with its guests and those of its leftovers, and the week marks a meal to
  check again.
- Copy of a past week: a week not prepared yet can copy one of the twelve weeks before it,
  day for day, with its guests, recipes, leftovers, complements and free days. The week says
  it is a copy, and marks the meals to check again or now out of season.
- Shopping list of a week: each ingredient is added up over the meals for the portions of
  their guests, a dish once for its leftovers, with the complements ticked; quantities are
  rounded up (pieces to the unit, grams and millilitres by 5) and each item says which meals
  it is for. Foods always in stock (salt, pepper, oils, vinegar, spices at first) are left
  aside unless ticked, and any food can be added to them or taken out. The list is made in
  one gesture and kept with its week.
- Update of the list of a week: once the menus changed, the week says so and the list
  screen shows what to add, take out or change before it is applied. Items added by hand
  stay; items already bought stay, and a larger quantity adds the rest as a new item; a
  quantity changed by hand is replaced only if ticked.
- Guided tour of the menus, offered on a week: times of each day, meals and guests,
  generation, keeping or changing a meal, shopping list, and a reminder that it is a help,
  not a medical opinion.

### Not yet

- For guests with different needs, a common dish is searched, but a variant of a dish by
  substitution is not proposed yet: the meal is left to fill and says what blocks.
- For a person who limits several sub-groups, an ingredient whose contents are not known in
  the catalogue is left out of the generation, so few recipes, or none, may be proposed; a
  recipe can still be chosen by hand, with its warnings. A decision on these contents is
  pending.
- The guided tour of the health filters, and the limits of the household in the request to
  an external AI assistant, come with that decision.

## [0.4.0] - 2026-12-08

### Added

- Recipes, with their own entry in the navigation bar: a list, a sheet for each recipe,
  and a form to type one. A recipe has a title, servings, meals, preparation, cooking and
  resting times, ingredients found in the catalogue with their quantity (the weight to
  give is shown: dry, drained…), steps, seasons, equipment, cost, source and language.
  What is typed and not saved is kept when the screen is left. A recipe can be edited,
  duplicated, suspended and reactivated, or deleted with an undo. Recipes are part of the
  full backup.
- Search of the recipes by title, without accents nor capitals, and filters that combine:
  preparation time, season (the current one in one tap), meal, main food, picnic,
  equipment at hand, and suspended recipes, which are hidden otherwise. The number of
  recipes found is shown; when none is, the filter to loosen is named.
- A recipe from an external AI assistant, without the app calling any service: a request
  to copy (meals, servings, times, ingredients to leave out, other constraints, and the
  format of the answer), shown in full with a warning about what is sent; then the answer
  to paste, whose structure is checked with a precise reason when it is refused. Each
  line of ingredients is found in the catalogue; a line not recognised is to be matched by
  hand, created as an ingredient of one's own (not evaluated), or left out before going
  on. A dry food given cooked is flagged and its quantity left to type. Any opinion of
  the assistant on FODMAPs or health is ignored. The recipe is "to try" until validated
  on its sheet.
- Backup of the recipes alone, in one gesture: a dated file holding every recipe and the
  own ingredients they use, sent through the share menu when the browser can, downloaded
  otherwise. The date of the last backup is shown, with a weekly reminder that can be
  turned off. The file is restored after a check, merged or replacing every recipe after
  a confirmation, with a preview and an undo; restoring it twice adds nothing.
- The first 10 recipes of the project, original, in French and in English, with the app:
  porridge, omelette, soups, salads, pasta, gratin, chicken, salmon, pork, yoghurt. They
  are read only, shown in the language of the interface; they can be suspended, or
  duplicated to be changed. Their 11 new ingredients (herbs, spices, salt, pepper, lemon,
  vinegar, crème fraîche) come with their Ciqual 2020 data.
- Markers on each recipe, worked out from its ingredients: vegetarian, vegan, pork,
  alcohol, no industrial product, and allergens. Ingredients can be labelled as
  industrial products.
- Some project recipes are revised, with new ingredients. Markers show the FODMAP
  groups a project recipe is designed low in ("Low FODMAP" when all of them); they are
  no verdict. The catalogue version is 0.3.1.
- Balance of the week on each recipe, after the guidelines of Santé publique France
  for adults: what a serving brings (vegetables, pulses, whole grains, fish, dairy
  products, nuts), meat against its weekly limit, and, when the recipe is not enough
  alone, project recipes to have in the same week. It is no medical opinion.
- 10 more project recipes, European or Asian, and 19 ingredients, each with its food
  group. The catalogue checks that the project recipes make a balanced week. The
  catalogue version is 0.3.2.
- The last 10 project recipes, European or Asian, for 30 in all: mackerel, lentil
  salad, frittata, carrot soup, tofu noodle salad, ginger beef, buckwheat galettes,
  smoothie, pancakes and crumble; 3 more ingredients. The catalogue version is 0.3.3.
- 12 more project recipes, 42 in all: two breads for the bread machine, three sardine
  dishes, plantain, polenta, radishes, peppers, courgettes, tomatoes and five cheeses;
  13 more ingredients. Recipes can need a bread machine. The catalogue version is 0.3.4.
- Guided tour of the recipes, in six steps: search and filters, the project's recipes and
  one's own, the sheet of a recipe, the ways to add one, their backup, and the limits of
  the markers. The about section names the guidelines of the balance of the week.

## [0.3.0] - 2026-12-07

### Added

- Ingredient catalogue, reached from the shopping lists: a search that ignores
  accents, capitals and plurals, and a sheet for each ingredient with its limits
  per sub-group, their sources and how far to trust them.
- Your own ingredients, which stay "not evaluated" until you give their limits,
  and corrections of a catalogue limit, marked as changed by you.
- The version of the catalogue and the notice about its values, in the about section.
- Portion trial: pick what the person copes with for each sub-group, add the
  ingredients of one portion with their quantity, and get a verdict (compatible,
  to adjust, incompatible or not evaluated) with the share of each ingredient.
  An unknown content is never counted as harmless, and a limit of zero makes the
  portion incompatible. The rule is approximate and not validated by a professional.
- Saturated fat: its content per 100 g with its source on the ingredient sheet, and
  the total of a portion in the trial. An unknown content is named, never counted
  as zero, and no ceiling is invented.
- Replacements of an ingredient: the role, a preparation note, and your own. In the
  portion trial, only the replacements that make the portion compatible are offered,
  and applying one makes a variant while the original portion is kept.
- Saturated fat of 31 of the 32 starting ingredients, from the Ciqual French food
  composition table (Anses, 2020, licence CC BY 4.0), with the source on each sheet
  and in the about section.
- Estimated lactose and excess-fructose limits for 21 of the 32 starting ingredients: the
  per-serve cutoff of Varney et al. (2017) divided by the Ciqual content. A content given
  only as "< x" is left unknown.
- Estimated fructan limits for 10 of the starting ingredients (onion, leek, carrot, bell
  pepper, tomato, courgette, banana, apple, orange, rolled oats): the per-serve
  cutoff of Varney et al. (2017) divided by the fructan content of Ferjancic et al. (2024,
  licence CC BY 4.0), with the study named in the about section. Sorbitol, mannitol and GOS stay unknown, so
  every ingredient is still "not evaluated".
- Guided tour of the ingredient catalogue, in six steps, offered once and available
  again from the screen. It changes no data.

### Changed

- The fructan limit of leek drops from 83.3 g to 7.6 g. The Australian Food Composition
  Database (Food Standards Australia New Zealand, Release 3, licence CC BY 4.0) gives
  2.6 g per 100 g of raw leek, against 0.24 g in Ferjancic et al. (2024): when two sources
  disagree, the higher content is kept. The table is credited in the about section.
- The catalogue keeps each content per 100 g with its source and the state of the food
  (raw, cooked, canned, dry, as sold), apart from the per-serve cutoffs of Varney et al.
  (2017); the limits are computed from both when the catalogue is built. Every limit stays
  the same. A content measured in another state is never used, and the about section
  says how the limits are estimated.
- Chickpeas and green lentils are described as they are bought: dry, or canned and
  drained, as four ingredients. Contents from the Australian Food Composition Database
  are added: fructans of onion, rolled oats, white rice and dry chickpeas and lentils, and
  sorbitol of apple (four varieties, the highest kept: 40 g). The fructan limit of rolled
  oats drops from 93.7 g to 75 g.
- The ingredient sheet and the portion trial say which weight to give: dry, before
  cooking, for rice, pasta, rolled oats, chickpeas and lentils; drained, out of the can,
  for canned chickpeas and lentils. The catalogue version is 0.2.5.
- The database moves to version 11, with a store for your ingredients and
  corrections and one for your replacements, which are part of the backup.
  Existing data is upgraded without loss.

## [0.2.0] - 2026-12-06

### Added

- Shopping lists: several lists, free items, stores and aisles, a store mode with
  large boxes, and a drive mode in two steps (order, then reception) that makes a
  list of the missing items. A closed list is kept and can be reopened.
- Prices: notes taken while shopping, a price per unit, alerts on a rise or a fall,
  replacements for an item not found, and a "Products and prices" screen with the
  history of each product, filtered by store, where a price can be corrected.
- Sharing: send a list as a file, through the share menu or as a text to paste;
  receive one, choose the lines to merge one by one, put duplicates together by
  adding up, merging or typing the quantity, and undo the last merge.
- A guided tour of the shopping list.
- Under each item still to buy, the store where it is cheapest among the prices known.
- Recurring items: a star marks an item, and every list that lacks it offers it in
  one tap.

### Changed

- The database moves to version 9: items keep the memory of the lines merged into
  them, and the recurring items have their own store. Existing data is upgraded
  without loss.

## [0.1.0] - 2026-12-05

### Added

- Installable web app that works offline, in French and English, with an install
  button on the start page.
- Local database that keeps the chosen language, with a warning when the browser
  cannot keep the data.
- Backup of all data to a file, and restore by merging or replacing, with an undo.
- Guided tours, with a first one about backup and restore.
- Deployment to Cloudflare Workers: preproduction from `main`, production from a
  version tag.

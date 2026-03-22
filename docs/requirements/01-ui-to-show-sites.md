We now have a [reasonable data baseline](../plans/01-data-sources-and-pipeline.md) of UNESCO sites.

The next step is to structure the presentational UI to show the UNESCO sites on the site's entry page, which should also be available at `/sites`.

We'll start with just the presentation of this information, and the next step will include adding some filtering, sorting and interacting (marking a site as visited). So keep that in mind.

## Grouping, Counts and Initial State

When there is no filtering applied (remember we haven't added this functionality yet!), we want to make all sites available on the page. But since it's so many sites, this "at-rest" state should be:

- Top-level group: by `region`
- Sub-grouped by: `countries`

Grouping should be collapsible (consider `shadcn/ui` `Accordion`).

Initially all should be collapsed.

When expanding a `region`, its `countries` sub-groups should also be expanded, but they should also be collapsible.

Order sites initially by name within their country group.

Remember that sites are often trans-national, so will show up in multiple countries.

Each collapsible group (`region` and `countries`) should show a count of sites within them. `region` counts should onlly count unique sites, as a site may be in multiple of that region's countries.

Very important detail: In future, it will be possible to turn off this grouping and/or filter sites — in that latter case, as well, the groupings would not be applied. So we should think of the interface as tabular data with each site being a row. In this grouped state, there might be multiple rows for a single site, but there wouldn't be when filtered.

## Site Summaries

Each site should render as a "row", initially in its associated country group. Because I want the list easy to scan, cards or other multi-column layouts are not appropriate.

Please propose an appropriate primitive, component or data-table approach for this, keeping in mind future filtering and sorting extensions.

Each site summary should show:

- Wikipedia thumbnail
- Site name
- Site countries
- Year inscribed
- Badges representing type/criteria of site (`shadcn/ui` has a `Badge` primitive we could base off of)

## Things to keep in mind

- Please look for an appropriate `shadcn/ui` primitive to build a given piece of UI on as a first step.
- Make sure the UI shows attributions for both Wikipedia and UNESCO in the right places.
- Please be rigorous about keeping presentational UI separate from orchestration or stateful UI.
- At least the name, if not more of the "row", will link in later phases to a `site/:id` route that will hit the Wikipedia API live to merge/extend site data.

## In scope

- Building out all presentational UI to get sites onto the screen
- Any helper/lib logic for transforming JSON data for component consumption
- Adding `/sites` route if it's not present (`/` route should also render the same thing)

## Not in scope

- Filtering or searching UI
- Any interaction beyond expanding/collapsing sections

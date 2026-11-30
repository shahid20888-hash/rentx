import { HUD_COUNSELOR_URL, agentsNearUrl, getStateResource, osmEmbedUrl, osmLinkUrl } from "@/lib/stateResources";

type LocalHelpProps = {
  cityName: string;
  stateCode: string;
  stateName?: string;
  lat: number;
  lng: number;
};

function ExternalIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" className="shrink-0">
      <path d="M5 2h7v7M12 2 5.5 8.5M10 9v3H2V4h3" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export function LocalHelp({ cityName, stateCode, stateName, lat, lng }: LocalHelpProps) {
  const resource = getStateResource(stateCode);

  return (
    <section aria-labelledby="local-help-heading" className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <figure className="overflow-hidden rounded-xl border border-line bg-white">
        <iframe
          title={`Map of ${cityName}, ${stateCode}`}
          src={osmEmbedUrl(lat, lng)}
          className="block h-[320px] w-full border-0 sm:h-[380px]"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 text-sm text-muted">
          <span>
            {cityName}, {stateCode} on OpenStreetMap
          </span>
          <a href={osmLinkUrl(lat, lng)} target="_blank" rel="noopener noreferrer" className="text-link inline-flex items-center gap-1">
            Open larger map <ExternalIcon />
          </a>
        </figcaption>
      </figure>

      <div className="space-y-5">
        <h2 id="local-help-heading" className="section-title">
          Find local help in {cityName}
        </h2>

        <div className="rounded-xl border border-line bg-white p-5">
          <h3 className="font-display text-lg font-bold">Real estate agents near {cityName}</h3>
          <p className="mt-1 text-[15px] leading-relaxed text-ink/75">
            See agents and brokerages close to {cityName} on Google Maps, with their current addresses, hours and
            reviews.
          </p>
          <a
            href={agentsNearUrl(cityName, stateCode)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-sign px-5 font-semibold text-white no-underline transition hover:bg-sign-deep hover:text-white"
          >
            Show agents on the map <ExternalIcon />
          </a>
        </div>

        {resource && (
          <div className="rounded-xl border border-line bg-white p-5">
            <h3 className="font-display text-lg font-bold">Check an agent&apos;s license</h3>
            <p className="mt-1 text-[15px] leading-relaxed text-ink/75">
              Before you sign anything, confirm the agent is licensed in {stateName ?? stateCode}. The official lookup
              is run by the {resource.agency}.
            </p>
            <a href={resource.licenseLookupUrl} target="_blank" rel="noopener noreferrer" className="text-link mt-3 inline-flex items-center gap-1">
              Official {stateCode} license lookup <ExternalIcon />
            </a>
          </div>
        )}

        <div className="rounded-xl border border-line bg-white p-5">
          <h3 className="font-display text-lg font-bold">Free, independent housing advice</h3>
          <p className="mt-1 text-[15px] leading-relaxed text-ink/75">
            HUD-approved housing counselors help with renting, buying a first home and budgeting, often at little or no
            cost. Search by ZIP code with the federal government&apos;s tool.
          </p>
          <a href={HUD_COUNSELOR_URL} target="_blank" rel="noopener noreferrer" className="text-link mt-3 inline-flex items-center gap-1">
            Find a HUD-approved counselor <ExternalIcon />
          </a>
        </div>
      </div>
    </section>
  );
}

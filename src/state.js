export const STATUS_ORDER = {
  live: 0,
  "near-live": 1,
  scheduled: 2,
  unknown: 3,
  unavailable: 4,
  offline: 5,
  ended: 6
};

export function filterVessels(vessels, filter, query) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return vessels
    .filter((vessel) => {
      if (filter === "live") return vessel.status === "live";
      if (filter === "scheduled") return vessel.status === "scheduled";
      if (filter === "video") return vessel.streams.some((stream) => stream.kind === "video");
      if (filter === "audio") return vessel.streams.some((stream) => stream.kind === "audio");
      return true;
    })
    .filter((vessel) => {
      if (!normalizedQuery) return true;
      const searchable = [
        vessel.name,
        vessel.organization,
        vessel.region,
        ...vessel.streams.map((stream) => stream.name)
      ].join(" ").toLocaleLowerCase();
      return searchable.includes(normalizedQuery);
    })
    .sort((a, b) => {
      const statusDifference = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      return statusDifference || a.name.localeCompare(b.name);
    });
}

export function getCounts(vessels) {
  return vessels.reduce((counts, vessel) => {
    if (vessel.status === "live") counts.liveVessels += 1;
    counts.activeCameras += vessel.streams.filter((stream) => stream.status === "near-live").length;
    if (vessel.status === "scheduled") counts.scheduledVessels += 1;
    counts.sources += vessel.streams.length;
    return counts;
  }, { liveVessels: 0, activeCameras: 0, scheduledVessels: 0, sources: 0 });
}

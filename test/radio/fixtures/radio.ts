import { stations } from "@src/data/radioStations";

export const getStationButton = (name: string) =>
  Array.from(document.querySelectorAll("button")).find((button) =>
    button.textContent?.includes(name),
  );

export const getMenuHeaderLoadingSpinner = () =>
  document.querySelector("ul.menu > li:first-child .loading");

export const getMenuHeaderRadioIcon = () =>
  document.querySelector("ul.menu > li:first-child svg");

export const getPlaybackToggle = () =>
  document.querySelector<HTMLElement>(
    "ul.menu > li:nth-child(3) .cursor-pointer",
  );

export const getPlaybackIcons = () => {
  const icons = document.querySelectorAll("ul.menu > li:nth-child(3) svg");

  return { play: icons[0], pause: icons[1] };
};

export const getHlsStation = () => {
  const station = stations.find((candidate) => candidate.url.includes(".m3u8"));
  if (!station) {
    throw new Error("No HLS station found");
  }
  return station;
};

export const getDirectStation = () => {
  const station = stations.find(
    (candidate) => !candidate.url.includes(".m3u8"),
  );
  if (!station) {
    throw new Error("No direct station found");
  }
  return station;
};

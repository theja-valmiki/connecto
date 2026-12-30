import { create } from "zustand";
export const resolutions = ["360p", "480p"];
export const streamHeight = (value: string) => (value === "360p" ? 360 : 480);
export const defaults = {
  path: "",
  minimum: 2,
  automatic: true,
  discovery: false,
  reconnect: true,
  timeout: 60,
  notifications: false,
  viewerMode: "Embedded",
  resolution: "480p",
  fps: 30,
  profile: "Balanced",
  adaptive: true,
  autoHide: true,
  fallback: true,
  volume: 100,
  remote: "System",
};
export type Options = typeof defaults;
const key = "console.options.v1";
function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "{}");
    const result = { ...defaults };
    for (const k of Object.keys(defaults) as (keyof Options)[])
      if (typeof raw[k] === typeof defaults[k]) Object.assign(result, { [k]: raw[k] });
    result.resolution = streamHeight(result.resolution) + "p";
    result.minimum = Math.max(2, result.minimum);
    return validOptions(result) ? result : defaults;
  } catch {
    return defaults;
  }
}
export function validOptions(o: Options) {
  return (
    o.path.length < 1024 &&
    ["Embedded", "Fullscreen", "Detached"].includes(o.viewerMode) &&
    resolutions.includes(o.resolution) &&
    ["Balanced", "Performance", "High quality"].includes(o.profile) &&
    ["System", "Dark"].includes(o.remote) &&
    Number.isInteger(o.minimum) &&
    o.minimum >= 2 &&
    o.minimum <= 10000 &&
    Number.isInteger(o.timeout) &&
    o.timeout > 0 &&
    o.timeout <= 60 &&
    o.volume >= 0 &&
    o.volume <= 100 &&
    [15, 30, 60].includes(o.fps)
  );
}
export const useOptions = create<Options>(load);
export function saveOptions(o: Options) {
  if (!validOptions(o)) throw Error("Invalid preferences");
  localStorage.setItem(key, JSON.stringify(o));
  useOptions.setState(o);
}
export function download(name: string, data: unknown) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    name.endsWith(".csv") && Array.isArray(data)
      ? new Blob(
          [
            [
              "time,device,severity,module,message,id,stage,reason,function,source",
              ...data.map((r) =>
                [
                  r.time,
                  r.device,
                  r.severity,
                  r.module,
                  r.message,
                  r.id,
                  r.stage,
                  r.reason,
                  r.functionName,
                  r.source,
                ]
                  .map((value) => '"' + String(value ?? "").replaceAll('"', '""') + '"')
                  .join(","),
              ),
            ].join("\r\n"),
          ],
          { type: "text/csv" },
        )
      : new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export const draftState = { dirty: false };

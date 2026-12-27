import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      theme="dark"
      position="bottom-right"
      toastOptions={{
        style: {
          background: "#121716",
          border: "1px solid color-mix(in srgb, #f0f2ec 16%, transparent)",
          color: "#f0f2ec",
        },
      }}
    />
  );
}

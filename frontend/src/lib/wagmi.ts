import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { AppChain } from "./contracts";

export const config = getDefaultConfig({
  appName: "DarkZOR FHE Console",
  projectId: "a51c54dcf4240568bf0f1c1eea6822b1",
  chains: [AppChain],
  ssr: false,
});



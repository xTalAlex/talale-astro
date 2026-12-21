type NavigationItem =
  | "posts"
  | "projects"
  | "general"
  | "freelance"
  | "llmsContext"
  | "ads";

export const navigation: Record<"Content" | "Settings", NavigationItem[]> = {
  Content: ["posts", "projects"],
  Settings: ["general", "freelance", "llmsContext", "ads"],
};

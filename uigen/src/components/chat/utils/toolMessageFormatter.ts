/**
 * Tool message formatting utilities
 * Converts technical tool names and arguments into user-friendly messages
 */

export interface ToolInvocationArgs {
  command?: string;
  path?: string;
  new_path?: string;
  file_text?: string;
  insert_line?: number;
  new_str?: string;
  old_str?: string;
  view_range?: number[];
}

/**
 * Extracts the filename from a file path
 * Handles both Unix (/) and Windows (\) path separators
 * @param path - Full file path (e.g., "/src/components/Button.tsx" or "C:\src\Button.tsx")
 * @returns Just the filename (e.g., "Button.tsx")
 */
export function getFileName(path: string): string {
  if (!path) return "file";

  // Normalize Windows backslashes to forward slashes
  const normalized = path.replace(/\\/g, "/");

  // Split by / and get the last part
  const parts = normalized.split("/");
  const fileName = parts[parts.length - 1];

  return fileName || "file";
}

/**
 * Formats a user-friendly message for tool invocations
 * @param toolName - Name of the tool (e.g., "str_replace_editor")
 * @param args - Tool arguments containing command, path, etc.
 * @returns Human-readable message (e.g., "Creating Button.tsx")
 */
export function formatToolMessage(
  toolName: string,
  args: ToolInvocationArgs
): string {
  const { command, path, new_path } = args;

  // Handle str_replace_editor commands
  if (toolName === "str_replace_editor") {
    const fileName = path ? getFileName(path) : "file";

    switch (command) {
      case "create":
        return `Creating ${fileName}`;
      case "str_replace":
        return `Editing ${fileName}`;
      case "insert":
        return `Updating ${fileName}`;
      case "view":
        return `Viewing ${fileName}`;
      case "undo_edit":
        return `Undoing changes to ${fileName}`;
      default:
        return `Modifying ${fileName}`;
    }
  }

  // Handle file_manager commands
  if (toolName === "file_manager") {
    const fileName = path ? getFileName(path) : "file";

    switch (command) {
      case "rename":
        const newFileName = new_path ? getFileName(new_path) : "new file";
        return `Renaming ${fileName} → ${newFileName}`;
      case "delete":
        return `Deleting ${fileName}`;
      default:
        return `Managing ${fileName}`;
    }
  }

  // Fallback for unknown tools (extensible for future tools)
  return toolName;
}

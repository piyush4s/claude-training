import { test, expect, describe } from "vitest";
import { getFileName, formatToolMessage } from "../toolMessageFormatter";

describe("getFileName", () => {
  test("extracts filename from Unix path", () => {
    expect(getFileName("/src/components/Button.tsx")).toBe("Button.tsx");
  });

  test("extracts filename from Windows path", () => {
    expect(getFileName("C:\\src\\components\\Button.tsx")).toBe("Button.tsx");
  });

  test("extracts filename from nested Unix path", () => {
    expect(getFileName("/very/deep/nested/path/Component.jsx")).toBe(
      "Component.jsx"
    );
  });

  test("extracts filename from nested Windows path", () => {
    expect(getFileName("C:\\Users\\Name\\Desktop\\App.tsx")).toBe("App.tsx");
  });

  test("handles path with no directory", () => {
    expect(getFileName("App.jsx")).toBe("App.jsx");
  });

  test("handles empty path", () => {
    expect(getFileName("")).toBe("file");
  });

  test("handles path with trailing slash", () => {
    expect(getFileName("/src/components/")).toBe("file");
  });

  test("handles mixed separators", () => {
    expect(getFileName("C:/src\\components/Button.tsx")).toBe("Button.tsx");
  });

  test("handles path with spaces", () => {
    expect(getFileName("/src/My Component.tsx")).toBe("My Component.tsx");
  });

  test("handles path with special characters", () => {
    expect(getFileName("/src/Button@2x.tsx")).toBe("Button@2x.tsx");
  });
});

describe("formatToolMessage - str_replace_editor", () => {
  test("formats create command", () => {
    const result = formatToolMessage("str_replace_editor", {
      command: "create",
      path: "/src/App.jsx",
    });
    expect(result).toBe("Creating App.jsx");
  });

  test("formats str_replace command", () => {
    const result = formatToolMessage("str_replace_editor", {
      command: "str_replace",
      path: "/src/components/Button.tsx",
    });
    expect(result).toBe("Editing Button.tsx");
  });

  test("formats insert command", () => {
    const result = formatToolMessage("str_replace_editor", {
      command: "insert",
      path: "/src/utils/helpers.ts",
    });
    expect(result).toBe("Updating helpers.ts");
  });

  test("formats view command", () => {
    const result = formatToolMessage("str_replace_editor", {
      command: "view",
      path: "/src/index.tsx",
    });
    expect(result).toBe("Viewing index.tsx");
  });

  test("formats undo_edit command", () => {
    const result = formatToolMessage("str_replace_editor", {
      command: "undo_edit",
      path: "/src/App.jsx",
    });
    expect(result).toBe("Undoing changes to App.jsx");
  });

  test("handles unknown command", () => {
    const result = formatToolMessage("str_replace_editor", {
      command: "unknown_command",
      path: "/src/App.jsx",
    });
    expect(result).toBe("Modifying App.jsx");
  });

  test("handles missing path", () => {
    const result = formatToolMessage("str_replace_editor", {
      command: "create",
    });
    expect(result).toBe("Creating file");
  });

  test("handles missing command", () => {
    const result = formatToolMessage("str_replace_editor", {
      path: "/src/App.jsx",
    });
    expect(result).toBe("Modifying App.jsx");
  });

  test("handles empty args", () => {
    const result = formatToolMessage("str_replace_editor", {});
    expect(result).toBe("Modifying file");
  });

  test("works with Windows paths", () => {
    const result = formatToolMessage("str_replace_editor", {
      command: "create",
      path: "C:\\src\\components\\Card.tsx",
    });
    expect(result).toBe("Creating Card.tsx");
  });
});

describe("formatToolMessage - file_manager", () => {
  test("formats rename command with both paths", () => {
    const result = formatToolMessage("file_manager", {
      command: "rename",
      path: "/src/OldName.jsx",
      new_path: "/src/NewName.jsx",
    });
    expect(result).toBe("Renaming OldName.jsx → NewName.jsx");
  });

  test("formats delete command", () => {
    const result = formatToolMessage("file_manager", {
      command: "delete",
      path: "/src/UnusedComponent.tsx",
    });
    expect(result).toBe("Deleting UnusedComponent.tsx");
  });

  test("handles rename without new_path", () => {
    const result = formatToolMessage("file_manager", {
      command: "rename",
      path: "/src/OldName.jsx",
    });
    expect(result).toBe("Renaming OldName.jsx → new file");
  });

  test("handles unknown command", () => {
    const result = formatToolMessage("file_manager", {
      command: "unknown",
      path: "/src/App.jsx",
    });
    expect(result).toBe("Managing App.jsx");
  });

  test("handles missing path", () => {
    const result = formatToolMessage("file_manager", {
      command: "delete",
    });
    expect(result).toBe("Deleting file");
  });

  test("works with Windows paths in rename", () => {
    const result = formatToolMessage("file_manager", {
      command: "rename",
      path: "C:\\src\\Old.tsx",
      new_path: "C:\\src\\New.tsx",
    });
    expect(result).toBe("Renaming Old.tsx → New.tsx");
  });

  test("handles empty args", () => {
    const result = formatToolMessage("file_manager", {});
    expect(result).toBe("Managing file");
  });
});

describe("formatToolMessage - unknown tools", () => {
  test("returns tool name for unknown tools", () => {
    const result = formatToolMessage("unknown_tool", {
      command: "some_command",
      path: "/src/file.tsx",
    });
    expect(result).toBe("unknown_tool");
  });

  test("handles custom tool names", () => {
    const result = formatToolMessage("custom_formatter", {});
    expect(result).toBe("custom_formatter");
  });

  test("is extensible for future tools", () => {
    const result = formatToolMessage("future_tool_v2", {
      command: "process",
      path: "/data/file.json",
    });
    expect(result).toBe("future_tool_v2");
  });
});

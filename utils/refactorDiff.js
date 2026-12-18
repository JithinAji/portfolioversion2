"use strict";

import DIFF_FILES from "../data/refactorDiff.json";
import { domGenerator } from "./domGenerator.js";

/**
 * Counts total added and removed lines across all hunks of a diff file entry.
 * @param {Object} fileEntry
 * @returns {{ added: number, removed: number }}
 */
function countDiffStats(fileEntry) {
  let added = 0;
  let removed = 0;

  for (const hunk of fileEntry.hunks) {
    for (const group of hunk.groups) {
      for (const line of group.lines) {
        if (line.kind === "add") added += 1;
        else if (line.kind === "del") removed += 1;
      }
    }
  }

  return { added, removed };
}

/**
 * Builds one table row for a context, added, or removed diff line.
 * @param {Object} line
 * @param {boolean} [hasNote] - Highlights the row when its group has a hover note
 * @returns {HTMLTableRowElement}
 */
function createDiffLineRow(line, hasNote) {
  const kindClass =
    line.kind === "add"
      ? "diff-line--add"
      : line.kind === "del"
        ? "diff-line--del"
        : "diff-line--ctx";

  const marker = line.kind === "add" ? "+" : line.kind === "del" ? "-" : " ";

  const oldNumCell = domGenerator.createTag(
    "td",
    line.oldLine !== undefined ? String(line.oldLine) : "",
    { className: "diff-cell diff-num" }
  );

  const newNumCell = domGenerator.createTag(
    "td",
    line.newLine !== undefined ? String(line.newLine) : "",
    { className: "diff-cell diff-num" }
  );

  const markerCell = domGenerator.createTag("td", marker, {
    className: "diff-cell diff-marker",
  });

  const codeSpan = domGenerator.createTag("span", line.code, {
    className: "diff-code-text",
  });

  const codeCell = domGenerator.createTag("td", codeSpan, {
    className: "diff-cell diff-code",
  });

  const rowClass = hasNote
    ? ["diff-line", kindClass, "diff-line--annotated"]
    : ["diff-line", kindClass];

  return domGenerator.createTag(
    "tr",
    [oldNumCell, newNumCell, markerCell, codeCell],
    { className: rowClass, style: hasNote ? { cursor: "help" } : undefined }
  );
}

/**
 * Builds the hidden annotation row that explains why a change group changed.
 * It is revealed while the pointer is over the group.
 * @param {string} note
 * @returns {HTMLTableRowElement}
 */
function createChangeAnnotation(note) {
  const label = domGenerator.createTag("span", "Why this change", {
    className: "diff-annotation-label",
    style: {
      display: "block",
      marginBottom: "0.2rem",
      fontSize: "0.62rem",
      fontWeight: "700",
      letterSpacing: "0.1em",
      textTransform: "uppercase",
      opacity: "0.75",
    },
  });

  const text = domGenerator.createTag("span", note, {
    className: "diff-annotation-text",
  });

  const box = domGenerator.createTag("div", [label, text], {
    className: "diff-annotation",
    style: {
      margin: "0.4rem 0.45rem 0.55rem",
      padding: "0.5rem 0.65rem",
      fontFamily: '"IBM Plex Mono", monospace',
      fontSize: "0.7rem",
      lineHeight: "1.5",
      background:
        "color-mix(in srgb, var(--theme-fg, #33ff33) 9%, var(--theme-bg, #0d0d0d))",
      borderLeft:
        "2px solid color-mix(in srgb, var(--theme-fg, #33ff33) 55%, transparent)",
      borderRadius: "3px",
    },
  });

  const cell = domGenerator.createTag("td", box, {
    className: "diff-annotation-cell",
    attrs: { colspan: "4" },
    style: { padding: "0" },
  });

  return domGenerator.createTag("tr", cell, {
    className: "diff-annotation-row",
    style: { display: "none" },
  });
}

/**
 * Renders the interactive GitHub-style Refactor Diff component into `container`.
 * @param {HTMLElement} container
 * @returns {HTMLElement}
 */
export function renderRefactorDiff(container) {
  let activeFileIndex = 0;

  const root = domGenerator.createTag("section", "", {
    className: "refactor-diff",
    attrs: { "aria-label": "Refactor Diff" },
  });

  const tabButtons = [];

  const tabBar = domGenerator.createTag("div", "", {
    className: "diff-tabs",
    attrs: { role: "tablist", "aria-label": "Refactored files" },
  });

  const headerFilename = domGenerator.createTag("span", "", {
    className: "diff-header-filename",
  });

  const headerStats = domGenerator.createTag("span", "", {
    className: "diff-header-stats",
  });


  const headerTop = domGenerator.createTag(
    "div",
    [headerFilename, headerStats],
    { className: "diff-header-top" }
  );

  const headerSummary = domGenerator.createTag("p", "", {
    className: "diff-header-summary",
  });

  const fileHeader = domGenerator.createTag(
    "div",
    [headerTop, headerSummary],
    { className: "diff-file-header" }
  );

  const table = domGenerator.createTag("table", "", {
    className: "diff-table",
  });

  const scrollBox = domGenerator.createTag("div", table, {
    className: "diff-scroll",
  });


  function renderFile(index) {
    activeFileIndex = index;
    table.textContent = "";

    tabButtons.forEach((btn, idx) => {
      const isSelected = idx === index;
      if (isSelected) domGenerator.addClass(btn, "active");
      else domGenerator.removeClass(btn, "active");
      domGenerator.addAttribute(btn, "aria-selected", String(isSelected));
    });

    const entry = DIFF_FILES[index];
    const stats = countDiffStats(entry);

    headerFilename.textContent = entry.file;
    headerSummary.textContent = entry.summary;
    headerStats.textContent = "";
    headerStats.appendChild(
      domGenerator.createTag("span", `+${stats.added}`, {
        className: "diff-stat-add",
      })
    );
    headerStats.appendChild(
      domGenerator.createTag("span", `-${stats.removed}`, {
        className: "diff-stat-del",
      })
    );

    for (const hunk of entry.hunks) {
      const hunkCell = domGenerator.createTag("td", hunk.header, {
        className: "diff-hunk-cell",
        attrs: { colspan: "4" },
      });
      const hunkRow = domGenerator.createTag("tr", hunkCell, {
        className: "diff-hunk-row",
      });
      const hunkTbody = domGenerator.createTag("tbody", hunkRow, {
        className: "diff-hunk-header-body",
      });
      table.appendChild(hunkTbody);

      hunk.groups.forEach((group) => {
        const note = group.note;
        const rows = group.lines.map((line) =>
          createDiffLineRow(line, Boolean(note))
        );
        const groupBody = domGenerator.createTag("tbody", rows);

        if (note) {
          const annotation = createChangeAnnotation(note);
          groupBody.appendChild(annotation);

          groupBody.addEventListener("mouseenter", () => {
            annotation.style.display = "table-row";
          });
          groupBody.addEventListener("mouseleave", () => {
            annotation.style.display = "none";
          });
        }

        table.appendChild(groupBody);
      });
    }
  }

  DIFF_FILES.forEach((entry, index) => {
    const stats = countDiffStats(entry);
    const label = domGenerator.createTag("span", entry.file, {
      className: "diff-tab-name",
    });
    const addBadge = domGenerator.createTag("span", `+${stats.added}`, {
      className: "diff-stat-add",
    });
    const delBadge = domGenerator.createTag("span", `-${stats.removed}`, {
      className: "diff-stat-del",
    });
    const counts = domGenerator.createTag("span", [addBadge, delBadge], {
      className: "diff-tab-counts",
    });

    const tabBtn = domGenerator.createTag("button", [label, counts], {
      className: "diff-tab",
      attrs: {
        type: "button",
        role: "tab",
        "aria-selected": "false",
      },
    });

    tabBtn.addEventListener("click", () => {
      if (index !== activeFileIndex) {
        renderFile(index);
      }
    });

    tabButtons.push(tabBtn);
    tabBar.appendChild(tabBtn);
  });

  root.appendChild(tabBar);
  root.appendChild(fileHeader);
  root.appendChild(scrollBox);

  renderFile(0);
  container.appendChild(root);

  return root;
}


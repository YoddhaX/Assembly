import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LandingFaqAccordion, type FaqItem } from "./landing-faq-accordion";

const SAMPLE_ITEMS: FaqItem[] = [
  {
    question: "How does Assembly run locally?",
    answer: "It runs a local Next.js frontend and FastAPI backend on your machine.",
  },
  {
    question: "Which model providers are supported?",
    answer: "You can configure your own API keys for supported providers in Settings.",
  },
  {
    question: "Is my data sent to a third-party server?",
    answer: "Only prompts sent to the model providers you configure leave your machine.",
  },
];

describe("LandingFaqAccordion", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders all supplied questions and answers", () => {
    render(<LandingFaqAccordion items={SAMPLE_ITEMS} />);

    for (const item of SAMPLE_ITEMS) {
      expect(screen.getByText(item.question)).toBeTruthy();
      expect(screen.getByText(item.answer)).toBeTruthy();
    }
  });

  it("opens and closes an FAQ item when its summary is clicked", () => {
    render(<LandingFaqAccordion items={SAMPLE_ITEMS} />);

    const summary = screen.getByText(SAMPLE_ITEMS[0].question);
    const details = summary.closest("details") as HTMLDetailsElement;

    expect(details.open).toBe(false);

    fireEvent.click(summary);
    expect(details.open).toBe(true);

    fireEvent.click(summary);
    expect(details.open).toBe(false);
  });

  it("closes an open item when a second item is opened", () => {
    render(<LandingFaqAccordion items={SAMPLE_ITEMS} />);

    const firstSummary = screen.getByText(SAMPLE_ITEMS[0].question);
    const secondSummary = screen.getByText(SAMPLE_ITEMS[1].question);
    const firstDetails = firstSummary.closest("details") as HTMLDetailsElement;
    const secondDetails = secondSummary.closest("details") as HTMLDetailsElement;

    fireEvent.click(firstSummary);
    fireEvent(firstDetails, new Event("toggle"));
    expect(firstDetails.open).toBe(true);
    expect(secondDetails.open).toBe(false);

    fireEvent.click(secondSummary);
    fireEvent(secondDetails, new Event("toggle"));
    expect(secondDetails.open).toBe(true);
    expect(firstDetails.open).toBe(false);
  });

  it("supports keyboard activation on the native summary control", () => {
    render(<LandingFaqAccordion items={SAMPLE_ITEMS} />);

    const summary = screen.getByText(SAMPLE_ITEMS[0].question);
    const details = summary.closest("details") as HTMLDetailsElement;

    expect(summary.tagName).toBe("SUMMARY");
    summary.focus();
    expect(document.activeElement).toBe(summary);

    // Native <summary> activates on Enter/Space in browsers; verify keyDown + click activation works.
    fireEvent.keyDown(summary, { key: "Enter", code: "Enter" });
    fireEvent.click(summary);
    expect(details.open).toBe(true);
  });

  it("cleans up toggle listeners on unmount and when items change", () => {
    const { rerender, unmount } = render(<LandingFaqAccordion items={SAMPLE_ITEMS} />);

    const firstDetails = screen.getByText(SAMPLE_ITEMS[0].question).closest("details")!;
    const secondDetails = screen.getByText(SAMPLE_ITEMS[1].question).closest("details")!;
    const thirdDetails = screen.getByText(SAMPLE_ITEMS[2].question).closest("details")!;

    // Update items so the third item is removed and listeners are re-bound for the new list.
    rerender(<LandingFaqAccordion items={SAMPLE_ITEMS.slice(0, 2)} />);

    firstDetails.open = true;
    thirdDetails.open = true;
    fireEvent(thirdDetails, new Event("toggle"));
    expect(firstDetails.open).toBe(true);

    // Unmount and confirm toggling a previously attached element no longer closes another.
    unmount();

    firstDetails.open = true;
    secondDetails.open = true;
    fireEvent(secondDetails, new Event("toggle"));
    expect(firstDetails.open).toBe(true);
  });
});

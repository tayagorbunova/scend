import { fireEvent, render, screen } from "@testing-library/react";
import type { PhotoWarning, StampDesign, UploadedPhoto } from "@scend/contracts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { uploadPhoto } from "@/lib/images-api";
import { ApiError } from "@/lib/send-api-request";
import { StampEditorStoreProvider } from "../../store";
import PhotoControls from "./photo-controls";

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_URL = "http://api.test";
});

vi.mock("@/styles/fonts", () => ({ fraunces: { style: { fontFamily: "Fraunces" } } }));
vi.mock("@/lib/images-api", () => ({ uploadPhoto: vi.fn() }));
vi.mock("../../shrink-photo", () => ({ shrinkPhoto: (file: File) => Promise.resolve(file) }));

const EMPTY_STAMP: StampDesign = {
  backgroundColor: "#e0458b",
  noise: 0,
  image: null,
  texts: [],
};

const CUTOUT: UploadedPhoto = {
  id: "0b0f7d9e-5d8c-4b43-9d7c-2f1d8f4c2a10",
  url: "https://storage.test/cutout.webp",
  width: 400,
  height: 600,
  warning: null,
};

function renderPhotoControls() {
  const { container } = render(
    <StampEditorStoreProvider initialStamp={EMPTY_STAMP}>
      <PhotoControls />
    </StampEditorStoreProvider>,
  );

  return container;
}

function choosePhoto(container: HTMLElement) {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]');

  if (!input) {
    throw new Error("PhotoControls renders no file input");
  }

  fireEvent.change(input, {
    target: { files: [new File(["photo"], "bottle.jpg", { type: "image/jpeg" })] },
  });
}

describe("PhotoControls", () => {
  beforeEach(() => {
    vi.mocked(uploadPhoto).mockReset();
  });

  it.each<{ warning: PhotoWarning; hint: string }>([
    {
      warning: "uncertain",
      hint: "This cutout may be off. Try another photo if it doesn't look right.",
    },
    { warning: "nearly_empty", hint: "Almost nothing was kept. Try another photo." },
    {
      warning: "barely_changed",
      hint: "The background may not have been removed. Try another photo.",
    },
  ])("announces the $warning hint after placing the cutout", async ({ warning, hint }) => {
    vi.mocked(uploadPhoto).mockResolvedValue({ ...CUTOUT, warning });
    choosePhoto(renderPhotoControls());

    expect(await screen.findByText(hint)).toHaveAttribute("role", "status");
  });

  it("shows no hint for a clean cutout", async () => {
    vi.mocked(uploadPhoto).mockResolvedValue(CUTOUT);
    choosePhoto(renderPhotoControls());

    await screen.findByRole("button", { name: "Remove photo" });

    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("removes the hint with the photo", async () => {
    const hint = "Almost nothing was kept. Try another photo.";
    vi.mocked(uploadPhoto).mockResolvedValue({ ...CUTOUT, warning: "nearly_empty" });
    choosePhoto(renderPhotoControls());
    await screen.findByText(hint);

    fireEvent.click(screen.getByRole("button", { name: "Remove photo" }));

    expect(screen.queryByText(hint)).not.toBeInTheDocument();
  });

  it.each([
    { status: 400, message: "This photo can't be cut out. Please try another one." },
    { status: 401, message: "Your session has expired. Please sign in again." },
    { status: 413, message: "This photo is too big. Please choose one under 15 MB." },
    { status: 415, message: "The API's message" },
    {
      status: 429,
      message: "You've reached today's limit of 20 photos. Please try again tomorrow.",
    },
    { status: 500, message: "Could not upload your photo. Please try again." },
    {
      status: 502,
      message: "Removing the background isn't working right now. Please try again in a moment.",
    },
    { status: 504, message: "Removing the background took too long. Please try again." },
  ])("shows an alert for a $status answer", async ({ status, message }) => {
    vi.mocked(uploadPhoto).mockRejectedValue(new ApiError(status, "The API's message"));
    choosePhoto(renderPhotoControls());

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});

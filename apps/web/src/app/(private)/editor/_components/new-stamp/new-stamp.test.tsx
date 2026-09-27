import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Fragrance, PhotoWarning, UploadedPhoto } from "@scend/contracts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { searchFragrances } from "@/lib/fragrances-api";
import { uploadPhoto } from "@/lib/images-api";
import { ApiError } from "@/lib/send-api-request";
import { DEFAULT_PHOTO_PLACEMENT } from "../stamp-editor/constants";
import NewStamp from "./new-stamp";

const { StampEditorScreen } = vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_URL = "http://api.test";

  return { StampEditorScreen: vi.fn(() => null) };
});

vi.mock("@/styles/fonts", () => ({ fraunces: { className: "fraunces" } }));
vi.mock("@/lib/images-api", () => ({ uploadPhoto: vi.fn() }));
vi.mock("@/lib/fragrances-api", () => ({
  searchFragrances: vi.fn(),
  addPrivateFragrance: vi.fn(),
}));
vi.mock("../stamp-editor/shrink-photo", () => ({
  shrinkPhoto: (file: File) => Promise.resolve(file),
}));
vi.mock("../stamp-editor/text-measurement", () => ({
  countTextLines: () => Promise.resolve(1),
}));
vi.mock("../stamp-editor-screen/stamp-editor-screen", () => ({ default: StampEditorScreen }));

const OUD_WOOD: Fragrance = {
  id: "0b0f7d9e-5d8c-4b43-9d7c-2f1d8f4c2a10",
  name: "Oud Wood",
  concentration: "eau_de_parfum",
  brand: { id: "5b1e0f3a-7c2d-4e6f-8a9b-0c1d2e3f4a5b", name: "Tom Ford" },
  isPrivate: false,
};

const CUTOUT: UploadedPhoto = {
  id: "9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d",
  url: "https://storage.test/cutout.webp",
  width: 400,
  height: 600,
  warning: null,
};

const WAITING_MESSAGE = "Making your cutout… The editor opens when it's ready.";

function renderNewStamp() {
  return render(<NewStamp />);
}

function getPhotoInput(container: HTMLElement) {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]');

  if (!input) {
    throw new Error("NewStamp renders no file input");
  }

  return input;
}

function pickPhoto(container: HTMLElement, name = "bottle.jpg") {
  fireEvent.change(getPhotoInput(container), {
    target: { files: [new File(["photo"], name, { type: "image/jpeg" })] },
  });
}

function deferUpload() {
  const upload = Promise.withResolvers<UploadedPhoto>();
  vi.mocked(uploadPhoto).mockReturnValueOnce(upload.promise);

  return upload;
}

async function choosePerfume() {
  fireEvent.change(screen.getByRole("textbox", { name: "Perfume" }), {
    target: { value: "Oud Wood" },
  });
  fireEvent.submit(screen.getByRole("search"));
  fireEvent.click(
    await screen.findByRole("button", { name: "Oud Wood, Tom Ford, Eau de Parfum (EDP)" }),
  );
}

function getEditorProps() {
  const call = StampEditorScreen.mock.lastCall as unknown[] | undefined;

  return call?.[0];
}

async function waitForEditor() {
  await waitFor(() => expect(StampEditorScreen).toHaveBeenCalled());
}

describe("NewStamp", () => {
  let previewCount = 0;

  beforeEach(() => {
    previewCount = 0;
    StampEditorScreen.mockClear();
    vi.mocked(uploadPhoto).mockReset();
    vi.mocked(uploadPhoto).mockReturnValue(new Promise(() => {}));
    vi.mocked(searchFragrances).mockResolvedValue([OUD_WOOD]);
    URL.createObjectURL = vi.fn(() => {
      previewCount += 1;

      return `blob:photo-${previewCount}`;
    });
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("the start screen", () => {
    it("first offers a photo or a search by name", () => {
      renderNewStamp();

      expect(screen.getByRole("button", { name: "Photo" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Search by name" })).toBeInTheDocument();
      expect(screen.queryByRole("textbox", { name: "Perfume" })).not.toBeInTheDocument();
    });

    it("accepts JPEG, PNG and WebP photos", () => {
      const { container } = renderNewStamp();

      expect(getPhotoInput(container)).toHaveAttribute("accept", "image/jpeg,image/png,image/webp");
    });

    it("moves to the perfume search after Search by name", async () => {
      renderNewStamp();

      fireEvent.click(screen.getByRole("button", { name: "Search by name" }));

      await waitFor(() => expect(screen.getByRole("textbox", { name: "Perfume" })).toHaveFocus());
      expect(screen.queryByRole("button", { name: "Photo" })).not.toBeInTheDocument();
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
    });

    it("moves to the perfume search after a photo is picked", async () => {
      const { container } = renderNewStamp();

      pickPhoto(container);

      await waitFor(() => expect(screen.getByRole("textbox", { name: "Perfume" })).toHaveFocus());
      expect(screen.queryByRole("button", { name: "Search by name" })).not.toBeInTheDocument();
    });
  });

  describe("the photo path", () => {
    it("shows the picked photo above the perfume search while the cutout is made", () => {
      const { container } = renderNewStamp();

      pickPhoto(container);

      const preview = screen.getByRole("img", { name: "Your photo" });
      const searchField = screen.getByRole("textbox", { name: "Perfume" });

      expect(preview).toHaveAttribute("src", "blob:photo-1");
      expect(screen.getByText("Making your cutout…")).toHaveAttribute("role", "status");
      expect(
        preview.compareDocumentPosition(searchField) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });

    it("announces progress in a status region that is on the screen before the photo is picked", () => {
      const { container } = renderNewStamp();
      const photoStatus = screen.getByRole("status");

      pickPhoto(container);

      expect(photoStatus).toHaveTextContent("Making your cutout…");
    });

    it("shows a placeholder when the browser can't show the photo", () => {
      const { container } = renderNewStamp();

      pickPhoto(container);
      fireEvent.error(screen.getByRole("img", { name: "Your photo" }));

      expect(screen.getByRole("img", { name: "Your photo" })).toHaveTextContent("No preview");
    });

    it.each<{ warning: PhotoWarning | null; status: string }>([
      { warning: null, status: "Your cutout is ready." },
      {
        warning: "uncertain",
        status: "This cutout may be off. Try another photo if it doesn't look right.",
      },
      { warning: "nearly_empty", status: "Almost nothing was kept. Try another photo." },
      {
        warning: "barely_changed",
        status: "The background may not have been removed. Try another photo.",
      },
    ])(
      "replaces the preview with the cutout and announces '$status'",
      async ({ warning, status }) => {
        const upload = deferUpload();
        const { container } = renderNewStamp();
        pickPhoto(container);

        upload.resolve({ ...CUTOUT, warning });

        expect(await screen.findByRole("img", { name: "Your cutout" })).toHaveAttribute(
          "src",
          CUTOUT.url,
        );
        expect(screen.queryByRole("img", { name: "Your photo" })).not.toBeInTheDocument();
        expect(screen.getByText(status)).toHaveAttribute("role", "status");
        expect(screen.getByRole("button", { name: "Try another photo" })).toBeInTheDocument();
        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:photo-1");
      },
    );

    it("loads the cutout in CORS mode, so the editor's canvas can reuse the cached copy", async () => {
      const upload = deferUpload();
      const { container } = renderNewStamp();
      pickPhoto(container);

      upload.resolve(CUTOUT);

      expect(await screen.findByRole("img", { name: "Your cutout" })).toHaveAttribute(
        "crossorigin",
        "anonymous",
      );
    });

    it("shows the error with Try another photo and Continue without a photo", async () => {
      const upload = deferUpload();
      const { container } = renderNewStamp();
      pickPhoto(container);

      upload.reject(new ApiError(502, "Bad Gateway"));

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Removing the background isn't working right now. Please try again in a moment.",
      );
      expect(screen.queryByRole("img", { name: "Your photo" })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Try another photo" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Continue without a photo" })).toBeInTheDocument();
      expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:photo-1");
    });

    it("keeps only the perfume search after Continue without a photo", async () => {
      const upload = deferUpload();
      const { container } = renderNewStamp();
      pickPhoto(container);
      upload.reject(new ApiError(502, "Bad Gateway"));

      fireEvent.click(await screen.findByRole("button", { name: "Continue without a photo" }));

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Try another photo" })).not.toBeInTheDocument();
      expect(screen.getByRole("textbox", { name: "Perfume" })).toBeInTheDocument();
    });

    it("moves focus to the perfume search after Continue without a photo", async () => {
      const upload = deferUpload();
      const { container } = renderNewStamp();
      pickPhoto(container);
      await waitFor(() => expect(screen.getByRole("textbox", { name: "Perfume" })).toHaveFocus());
      upload.reject(new ApiError(502, "Bad Gateway"));
      const continueButton = await screen.findByRole("button", {
        name: "Continue without a photo",
      });
      continueButton.focus();

      fireEvent.click(continueButton);

      await waitFor(() => expect(screen.getByRole("textbox", { name: "Perfume" })).toHaveFocus());
    });

    it("moves focus to the perfume search after trying another photo", async () => {
      const upload = deferUpload();
      const { container } = renderNewStamp();
      pickPhoto(container);
      await waitFor(() => expect(screen.getByRole("textbox", { name: "Perfume" })).toHaveFocus());
      upload.resolve(CUTOUT);
      const tryAnotherButton = await screen.findByRole("button", { name: "Try another photo" });
      tryAnotherButton.focus();

      pickPhoto(container, "another-bottle.jpg");

      await waitFor(() => expect(screen.getByRole("textbox", { name: "Perfume" })).toHaveFocus());
    });

    it("makes a new cutout from another photo", async () => {
      const firstUpload = deferUpload();
      const secondUpload = deferUpload();
      const { container } = renderNewStamp();
      pickPhoto(container);
      firstUpload.reject(new ApiError(400, "Bad Request"));
      await screen.findByRole("button", { name: "Try another photo" });

      pickPhoto(container, "another-bottle.jpg");

      expect(screen.getByRole("img", { name: "Your photo" })).toHaveAttribute(
        "src",
        "blob:photo-2",
      );
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();

      secondUpload.resolve(CUTOUT);

      expect(await screen.findByRole("img", { name: "Your cutout" })).toBeInTheDocument();
    });

    it("releases the preview when the screen closes before the cutout is ready", () => {
      const { container, unmount } = renderNewStamp();
      pickPhoto(container);

      unmount();

      expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:photo-1");
    });
  });

  describe("opening the editor", () => {
    it("opens it with the cutout when the perfume is picked after the cutout is ready", async () => {
      const upload = deferUpload();
      const { container } = renderNewStamp();
      pickPhoto(container);
      upload.resolve(CUTOUT);
      await screen.findByRole("img", { name: "Your cutout" });

      await choosePerfume();
      await waitForEditor();

      expect(getEditorProps()).toMatchObject({
        editedStamp: { kind: "new", fragranceId: OUD_WOOD.id },
        initialDesign: { image: { ...DEFAULT_PHOTO_PLACEMENT, imageId: CUTOUT.id } },
        initialPhotoUrls: { [CUTOUT.id]: CUTOUT.url },
        focusHeadingOnMount: true,
      });
      expect(screen.queryByRole("heading", { name: "Create a stamp" })).not.toBeInTheDocument();
    });

    it("waits for the cutout when the perfume is picked first", async () => {
      const upload = deferUpload();
      const { container } = renderNewStamp();
      pickPhoto(container);

      await choosePerfume();

      expect(await screen.findByText(WAITING_MESSAGE)).toHaveAttribute("role", "status");
      expect(StampEditorScreen).not.toHaveBeenCalled();

      upload.resolve(CUTOUT);
      await waitForEditor();

      expect(getEditorProps()).toMatchObject({
        initialDesign: { image: { imageId: CUTOUT.id } },
        initialPhotoUrls: { [CUTOUT.id]: CUTOUT.url },
      });
    });

    it("opens it without a photo after Search by name", async () => {
      renderNewStamp();
      fireEvent.click(screen.getByRole("button", { name: "Search by name" }));

      await choosePerfume();
      await waitForEditor();

      expect(getEditorProps()).toMatchObject({
        editedStamp: { kind: "new", fragranceId: OUD_WOOD.id },
        initialDesign: { image: null },
        initialPhotoUrls: {},
      });
    });

    it("stays on the error when a waiting cutout fails, then opens it without a photo on Continue without a photo", async () => {
      const upload = deferUpload();
      const { container } = renderNewStamp();
      pickPhoto(container);
      await choosePerfume();

      upload.reject(new ApiError(504, "Gateway Timeout"));

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Removing the background took too long. Please try again.",
      );
      expect(StampEditorScreen).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole("button", { name: "Continue without a photo" }));
      await waitForEditor();

      expect(getEditorProps()).toMatchObject({
        editedStamp: { kind: "new", fragranceId: OUD_WOOD.id },
        initialDesign: { image: null },
      });
    });

    it("opens it with another photo's cutout after a waiting cutout fails", async () => {
      const firstUpload = deferUpload();
      const secondUpload = deferUpload();
      const { container } = renderNewStamp();
      pickPhoto(container);
      await choosePerfume();
      firstUpload.reject(new ApiError(400, "Bad Request"));
      await screen.findByRole("button", { name: "Try another photo" });

      pickPhoto(container, "another-bottle.jpg");
      secondUpload.resolve(CUTOUT);
      await waitForEditor();

      expect(getEditorProps()).toMatchObject({
        initialDesign: { image: { imageId: CUTOUT.id } },
        initialPhotoUrls: { [CUTOUT.id]: CUTOUT.url },
      });
    });
  });
});

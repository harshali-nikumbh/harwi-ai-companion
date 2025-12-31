"use client";

type Props = {
  chatTitle: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function DeleteChatModal({
  chatTitle,
  onCancel,
  onConfirm,
}: Props) {
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-[420px] rounded-2xl bg-[#1E1E1E] text-white p-6 shadow-2xl">
        <h2 className="text-lg font-semibold mb-2">
          Delete chat?
        </h2>

        <p className="text-sm text-gray-300 mb-6">
          This will delete <span className="font-medium">{chatTitle}</span>.
        </p>

        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm bg-[#2A2A2A] hover:bg-[#333]"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg text-sm bg-red-600 hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

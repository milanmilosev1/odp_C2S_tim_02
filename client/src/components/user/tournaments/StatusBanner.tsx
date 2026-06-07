type StatusBannerProps = {
  message: {
    text: string;
    type: "success" | "error";
  };
};

export function StatusBanner({ message }: StatusBannerProps) {
  return (
    <div
      className={`p-4 rounded-xl border text-center font-bold text-sm uppercase tracking-wide ${
        message.type === "success"
          ? "bg-green-500/10 border-green-500/30 text-green-400"
          : "bg-red-500/10 border-red-500/30 text-red-400"
      }`}
    >
      {message.text}
    </div>
  );
}

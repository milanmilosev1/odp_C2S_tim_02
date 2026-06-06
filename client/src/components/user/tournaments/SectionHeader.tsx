type SectionHeaderProps = {
  title: string;
};

export function SectionHeader({ title }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between px-2">
      <h2 className="text-xl font-bold tracking-widest text-white uppercase italic">
        {title}
      </h2>
      <div className="h-px flex-1 ml-8 bg-white/10" />
    </div>
  );
}

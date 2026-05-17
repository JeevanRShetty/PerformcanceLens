type Props = {
  label: string;
  value: string;
};

const MetricCard = ({ label, value }: Props) => {
  return (
    <div className="rounded-3xl bg-white/5 p-5">
      <p className="text-sm text-gray-400">
        {label}
      </p>

      <h3 className="mt-3 text-3xl font-bold">
        {value || "-"}
      </h3>
    </div>
  );
};

export default MetricCard;
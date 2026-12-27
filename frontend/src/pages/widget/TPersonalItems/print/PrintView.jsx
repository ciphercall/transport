export const SimpleView = ({data}) => {
  const {
    vehicle,
    employee,
    workshop,
    request_date,
    issue_type,
    description,
    priority,
    status,
    requested_parts,
    estimated_cost,
    approval_note,
  } = data;

  return (
    <div className="p-6 text-sm">
      {/* Invoice Info */}
      <div className="mb-6 grid grid-cols-2 gap-4">
        <p>
          <strong>Vehicle:</strong> {vehicle?.tVehicleNo || "-"}
        </p>
        <p>
          <strong>Date:</strong> {request_date || "-"}
        </p>
        <p>
          <strong>Issue:</strong> {issue_type || "-"}
        </p>
        <p>
          <strong>Priority:</strong> {priority || "-"}
        </p>
        <p>
          <strong>Status:</strong> {status || "-"}
        </p>
        <p>
          <strong>Workshop:</strong> {workshop?.workshop_name || "-"}
        </p>
        <p>
          <strong>Employee:</strong> {employee?.employeeName || "-"}
        </p>
        <p>
          <strong>Estimated Cost:</strong> {estimated_cost || "-"}
        </p>
      </div>

      {/* Description */}
      <div className="mb-6">
        <p className="mb-2 font-semibold">Description</p>
        <div className="border-black min-h-[60px] border p-3">
          {description || "-"}
        </div>
      </div>

      {/* Parts Table */}
      <table className="mb-6 w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="border-black border p-2">#</th>
            <th className="border-black border p-2 text-left">Part</th>
            <th className="border-black border p-2 text-right">Qty</th>
          </tr>
        </thead>
        <tbody>
          {requested_parts?.length > 0 ? (
            requested_parts.map((part, index) => (
              <tr key={index}>
                <td className="border-black border p-2">{index + 1}</td>
                <td className="border-black border p-2">{part.part || "-"}</td>
                <td className="border-black border p-2 text-right">
                  {part.qty || 0}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3" className="border-black border p-2 text-center">
                No requested parts
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Approval Note */}
      <div className="mb-10">
        <p className="mb-1 font-semibold">Approval Note</p>
        <div className="border-black min-h-[50px] border p-3">
          {approval_note || "-"}
        </div>
      </div>

      {/* Signature */}
      <div className="mt-12 flex justify-between text-xs">
        <div>
          <p>________________________</p>
          <p>Authorized Signature</p>
        </div>
        <div>
          <p>________________________</p>
          <p>Date</p>
        </div>
      </div>
    </div>
  );
};


export const Print = ({ data }) => {
  const {
    vehicle,
    employee,
    workshop,
    request_date,
    issue_type,
    description,
    priority,
    status,
    requested_parts,
    estimated_cost,
    approval_note,
  } = data;

  return (
    <div className="p-6 text-sm">
      {/* Invoice Info */}
      <div className="mb-6 grid grid-cols-2 gap-4">
        <p>
          <strong>Vehicle:</strong> {vehicle?.tVehicleNo || "-"}
        </p>
        <p>
          <strong>Date:</strong> {request_date || "-"}
        </p>
        <p>
          <strong>Issue:</strong> {issue_type || "-"}
        </p>
        <p>
          <strong>Priority:</strong> {priority || "-"}
        </p>
        <p>
          <strong>Status:</strong> {status || "-"}
        </p>
        <p>
          <strong>Workshop:</strong> {workshop?.workshop_name || "-"}
        </p>
        <p>
          <strong>Employee:</strong> {employee?.employeeName || "-"}
        </p>
        <p>
          <strong>Estimated Cost:</strong> {estimated_cost || "-"}
        </p>
      </div>

      {/* Description */}
      <div className="mb-6">
        <p className="mb-2 font-semibold">Description</p>
        <div className="border-black min-h-[60px] border p-3">
          {description || "-"}
        </div>
      </div>

      {/* Parts Table */}
      <table className="mb-6 w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="border-black border p-2">#</th>
            <th className="border-black border p-2 text-left">Part</th>
            <th className="border-black border p-2 text-right">Qty</th>
          </tr>
        </thead>
        <tbody>
          {requested_parts?.length > 0 ? (
            requested_parts.map((part, index) => (
              <tr key={index}>
                <td className="border-black border p-2">{index + 1}</td>
                <td className="border-black border p-2">{part.part || "-"}</td>
                <td className="border-black border p-2 text-right">
                  {part.qty || 0}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3" className="border-black border p-2 text-center">
                No requested parts
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Approval Note */}
      <div className="mb-10">
        <p className="mb-1 font-semibold">Approval Note</p>
        <div className="border-black min-h-[50px] border p-3">
          {approval_note || "-"}
        </div>
      </div>

      {/* Signature */}
      <div className="mt-12 flex justify-between text-xs">
        <div>
          <p>________________________</p>
          <p>Authorized Signature</p>
        </div>
        <div>
          <p>________________________</p>
          <p>Date</p>
        </div>
      </div>
    </div>
  );
};


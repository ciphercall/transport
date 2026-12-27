import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import TVehicleKmplService from "@/services/TVehicleKmplService";
import CreateVehicle from "@/pages/tp-vehicle/CreateVehicle.jsx";
import CreateKmpl from "@/pages/tKMPL/CreateKmpl.jsx";

const tVehicleKmplService = new TVehicleKmplService();

export default function UpdateKmpl() {
  const { id } = useParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchVehicle = async () => {
      try {
        const res = await tVehicleKmplService.getOne(id);
        setData(res);
      } catch (error) {
        console.error("Failed to fetch vehicle:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicle();
  }, [id]);

  if (loading) return <p>Loading...</p>;

  console.log("data", data);

  return (
    <>
      <CreateKmpl KmplData={data} type="update" />

      {/*{vehicle ? (*/}
      {/*  <pre className="rounded bg-gray-900 p-4 text-green-400">*/}
      {/*    {JSON.stringify(vehicle, null, 2)}*/}
      {/*  </pre>*/}
      {/*) : (*/}
      {/*  <p>No data found</p>*/}
      {/*)}*/}
    </>
  );
}

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import TpVehiclesService from "@/services/TpVehiclesService";
import CreateVehicle from "@/pages/tp-vehicle/CreateVehicle.jsx";

const tpVehiclesService = new TpVehiclesService();

export default function UpdateVehicle() {
  const { id } = useParams();

  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchVehicle = async () => {
      try {
        const res = await tpVehiclesService.getOne(id);
        setVehicle(res.vehicle);
      } catch (error) {
        console.error("Failed to fetch vehicle:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicle();
  }, [id]);

  if (loading) return <p>Loading...</p>;

  return (
    <>
      <CreateVehicle vehicle={vehicle} type="update" />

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

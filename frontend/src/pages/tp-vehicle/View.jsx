import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import TpVehiclesService from "@/services/TpVehiclesService";
import VehicleView from "@/pages/tp-vehicle/view/VehicleView.jsx";
import DocView from "@/pages/tp-vehicle/view/DocView.jsx";
import BackButton from "@/components/ui/BackButton.jsx";
import ViewPrint from "@/pages/tp-vehicle/prints/ViewPrint.jsx";
import TransportReportService from "@/services/TransportReportService.js";
import TripViewTable from "@/pages/tp-vehicle/view/TripViewTable.jsx";

const tpVehiclesService = new TpVehiclesService();

export default function ViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [trips, setTrips] = useState(null);
  const [checkData, setCheckData] = useState({
    document: false,
    tripSummary: false,
  });

  useEffect(() => {
    const fetchDocument = async () => {
      try {
        const vehicle = await tpVehiclesService.getOne(id);

        console.log("vehicle", vehicle);
        setData(vehicle); // in case your API already returns full vehicle info
      } catch (err) {
        console.error(err);
      }
    };

    fetchDocument();
  }, [id]);

  useEffect(() => {
    if (!data?.vehicle?.id) return;

    const fetchTrips = async () => {
      const filter = {
        vehicleId: data.vehicle.id,
      };

      try {
        const trips =
          await TransportReportService.TripVehicleWiseReport(filter);

        setTrips(trips);
      } catch (err) {
        console.error(err);
        setTrips(null);
      }
    };

    fetchTrips();
  }, [data?.vehicle?.id]);

  const hasTrips = Array.isArray(trips?.data) && trips.data.length > 0;

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;

    setCheckData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  }

  return (
    <div className="md:p-6">
      <div className="relative mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Vehicle Information</h1>
        <BackButton link="/vehicles-info" />
        <div class="absolute -bottom-28 -right-2 md:right-0">
          <ViewPrint checkData={checkData} data={data} trips={trips} />
        </div>
      </div>

      {/* Vehicle view */}
      <VehicleView trips={trips} data={data?.vehicle} />

      {/* Document view */}
      <DocView
        handleCheckboxChange={handleCheckboxChange}
        checkData={checkData}
        setCheckData={setCheckData}
        documents={data?.vehicle.documents}
        print={true}
      />

      {/* Trip view */}
      {hasTrips && (
        <TripViewTable
          handleCheckboxChange={handleCheckboxChange}
          checkData={checkData}
          setCheckData={setCheckData}
          data={trips}
        />
      )}
    </div>
  );
}

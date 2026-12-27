import Card from "@/pages/Trips/Card";
import {
  LabelField,
  SelectField,
  InputField,
  TextareaField,
} from "@/components/ui/FromField";
import { areaTypes } from "@/data/selectDemoData";

export default function SettingAreaUpdate({
  areaFrom,
  setAreaFrom,
  companies,
  sectors,
  divisions,
  districts,
  upazilas,
}) {
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setAreaFrom((prevData) => ({
      ...prevData,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  return (
    <Card title="Update Trip Area">
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4">
        {/* Company */}
        <div>
          <LabelField htmlFor="company_id">Company</LabelField>
          <SelectField
            id="company_id"
            name="company_id"
            options={companies}
            value={areaFrom.company_id || ""}
            onChange={handleChange}
          />
        </div>

        {/* Sector */}
        <div>
          <LabelField htmlFor="sector_id">Sector</LabelField>
          <SelectField
            id="sector_id"
            name="sector_id"
            options={sectors}
            value={areaFrom.sector_id || ""}
            onChange={handleChange}
          />
        </div>

        {/* Area Name English */}
        <div>
          <LabelField htmlFor="area_name_en">Area Name (En)</LabelField>
          <InputField
            type="text"
            placeholder="Enter area name (English)..."
            name="area_name_en"
            value={areaFrom.area_name_en || ""}
            onChange={handleChange}
          />
        </div>

        {/* Area Name Bangla */}
        <div>
          <LabelField htmlFor="area_name_bn">Area Name (Bn)</LabelField>
          <InputField
            type="text"
            placeholder="Enter area name (Bangla)..."
            name="area_name_bn"
            value={areaFrom.area_name_bn || ""}
            onChange={handleChange}
          />
        </div>

        {/* Type */}
        <div>
          <LabelField htmlFor="type">Type</LabelField>
          <SelectField
            id="type"
            name="type"
            options={areaTypes}
            value={areaFrom.type || ""}
            onChange={handleChange}
          />
        </div>

        {/* Division */}
        <div>
          <LabelField htmlFor="division_id">Division</LabelField>
          <SelectField
            id="division_id"
            name="division_id"
            options={divisions}
            value={areaFrom.division_id || ""}
            onChange={handleChange}
          />
        </div>

        {/* District */}
        <div>
          <LabelField htmlFor="district_id">District</LabelField>
          <SelectField
            id="district_id"
            name="district_id"
            options={districts}
            value={areaFrom.district_id || ""}
            onChange={handleChange}
          />
        </div>

        {/* Thana */}
        <div>
          <LabelField htmlFor="thana_id">Thana</LabelField>
          <SelectField
            id="thana_id"
            name="thana_id"
            options={upazilas}
            value={areaFrom.thana_id || ""}
            onChange={handleChange}
          />
        </div>

        {/* Address */}
        <div className="">
          <LabelField htmlFor="address">Address</LabelField>
          <TextareaField
            id="address"
            name="address"
            placeholder="Enter full address..."
            value={areaFrom.address || ""}
            onChange={handleChange}
          />
        </div>

        {/* Latitude */}
        <div>
          <LabelField htmlFor="latitude">Latitude</LabelField>
          <InputField
            type="number"
            placeholder="Enter latitude..."
            name="latitude"
            value={areaFrom.latitude || ""}
            onChange={handleChange}
          />
        </div>

        {/* Longitude */}
        <div>
          <LabelField htmlFor="longitude">Longitude</LabelField>
          <InputField
            type="number"
            placeholder="Enter longitude..."
            name="longitude"
            value={areaFrom.longitude || ""}
            onChange={handleChange}
          />
        </div>

        {/* Status */}
        {/* <div>
          <LabelField htmlFor="status">Status</LabelField>
          <InputField
            type="text"
            placeholder="Active / Inactive"
            name="status"
            value={areaFrom.status || ""}
            onChange={handleChange}
          />
        </div> */}
      </div>
    </Card>
  );
}

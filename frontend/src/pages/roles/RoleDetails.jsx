import { useTranslation } from 'react-i18next';
import React, { useEffect, useState } from "react";
import Details from "../../components/encaps/roles/RoleDetails";
import RoleService from "@/services/RoleService";
import { Link, useParams } from "react-router-dom";
import Button from "@/components/ui/Button";

const RoleDetails = () => {
  const { t } = useTranslation();
  const params = useParams();
  const { id } = params;

  const [role, setRole] = useState(null);
  const [details, setDetails] = useState(null);

  async function getOne(id) {
    try {
      const data = await new RoleService().getOne(id);
      setRole(data);
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    getOne(id);
  }, []);

  return (
    <div>
      <div className="my-2 flex justify-end gap-4">
        <Link to={`/_print/roledetailsprint/${id}`}>
          <Button
            text={t('rolePage.printDetails')}
            icon={"heroicons:printer"}
            className="btn-sm bg-success-600"
            textColor="text-black"
          />
        </Link>
        <Link to="/roles">
          <Button
            text={t('rolePage.back')}
            icon="heroicons:arrow-left"
            className="btn-sm bg-primary-500"
          />
        </Link>
      </div>

      <h5>{t('rolePage.detailsTitle')}</h5>

      <Details details={role} />
    </div>
  );
};

export default RoleDetails;

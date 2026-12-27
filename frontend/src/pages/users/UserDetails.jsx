import { useTranslation } from "react-i18next";
import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import KeyValuePair from '@/components/ui/KeyValuePair';
import Card from '@/components/ui/Card';
import UserService from '@/services/UserService';
import EmployeeService from '@/services/EmployeeService';
import Loading from '@/components/Loading';
import Button from '@/components/ui/Button';
import { sectorLabel } from '@/services/SectorService.js';
// import images
import defaultVector from '../../assets/images/avatar/no-image.svg';

const UserImage = ({ imageUrl }) => {
  const { t } = useTranslation();
  const handleImageError = (e) => {
    e.target.src = defaultVector;
  };

  return (
    <div className='inline-flex items-center'>
      <img
        src={imageUrl}
        className='w-[50px] h-[50px] rounded-full object-cover mb-4 mx-4'
        alt={t("userPage.userImage")}
        onError={handleImageError}
      />
    </div>
  );
};

const SignatureImage = ({ imageUrl }) => {
  const { t } = useTranslation();
  const handleImageError = (e) => {
    e.target.src = defaultVector;
  };

  return (
    <div className='inline-flex items-center'>
      <img
        src={imageUrl}
        className='w-[100px] h-[40px]  object-cover mb-4 mx-4'
        alt={t("userPage.signature")}
        onError={handleImageError}
      />
    </div>
  );
};

const UserDetails = () => {
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [employeeName, setEmployeeName] = useState(null); // State for Employee Name

  const params = useParams();
  const { id } = params;

  async function getOne(id) {
    try {
      // Fetch the user data
      const data = await new UserService().getOne(id);
      setUser(data);

      // Fetch the employee name if employeeId exists
      if (data?.employeeId) {
        const employeeService = new EmployeeService();
        const employeeList = await employeeService.getSalesEmpList();

        // Find the employee by ID
        const employee = employeeList.find(emp => emp.employeeId === data.employeeId);
        setEmployeeName(employee?.employeeName || null);
      } else {
        setEmployeeName(null);
      }
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    getOne(id);
  }, []);

  if (!user) return <Loading />;

  return (
    <div>
      <div className='flex justify-end my-4'>
        <Link to='/users'>
          <Button
            text={t("userPage.back")}
            icon='heroicons:arrow-left'
            className='btn-sm bg-primary-500 '
          />
        </Link>
      </div>
      <h4>{t("userPage.detailsTitle")}</h4>

      <Card className='my-2'>
        <div className='flex justify-between gap-4'>
          <h5 className='my-2 px-4'>{user?.name}</h5>
          {user?.employeeId ? (
            <Link to={`/employee-details/${user?.employeeId}`}>
              <Button className='btn-sm btn-success my-1'>
                {t("userPage.employeeProfile")}
              </Button>
            </Link>
          ) : null}
        </div>
        <UserImage imageUrl={user?.image} />
        <KeyValuePair name={t("userPage.username")} value={user?.username} />
        <KeyValuePair name={t("userPage.email")} value={user?.email} />
        <KeyValuePair
          name={t("userPage.admin")}
          value={!!Number(user?.isAdmin) ? t("userPage.yes") : t("userPage.no")}
        />
        <KeyValuePair
          name={t("userPage.superAdmin")}
          value={!!Number(user?.isSuperAdmin) ? t("userPage.yes") : t("userPage.no")}
        />
        <KeyValuePair
          name={t("userPage.banned")}
          value={!!Number(user?.isBanned) ? t("userPage.yes") : t("userPage.no")}
        />
        <KeyValuePair name={t("userPage.employeeId")} value={user?.employeeId || t("userPage.na")} />
        <KeyValuePair name={t("userPage.employeeName")} value={employeeName || t("userPage.na")} /> {/* Added Employee Name */}
        <KeyValuePair
          name={t("userPage.userType")}
          value={user?.employeeId ? t("userPage.employee") : t("userPage.systemAdministrator")}
        />
        <KeyValuePair name={t("userPage.ipAddress")} value={user?.ipAddress} />
        <KeyValuePair name={t("userPage.note")} value={user?.note} />
        <KeyValuePair
          name={t("userPage.status")}
          value={!!Number(user?.status) ? t("userPage.active") : t("userPage.inactive")}
        />
      </Card>

      <Card className='my-4'>
        <h5 className='my-2'>{t("userPage.roles")}</h5>

        {user?.roles?.map((role) => role?.roleName)?.join(', ')}
      </Card>

      <Card className='my-4'>
        <h5 className='my-2'>{t("userPage.sectors")}</h5>
        {/* `Name (code)` per sector — sectorCode is read-only (HRM sync). */}
        {(user?.sectors || [])
          .map((sec) => sectorLabel(sec))
          .filter(Boolean)
          .join(', ')}
      </Card>

      <Card className='my-4'>
        <h5 className='my-2'>{t("userPage.productCategories")}</h5>
        {user?.categories?.map((cate) => cate?.name)?.join(', ')}
      </Card>
      <Card className='my-4'>
        <div className='flex justify-between'>
          <span>
            <h5>{t("userPage.signature")}</h5>
          </span>
          <SignatureImage imageUrl={user?.signature} className='ml-2' />
        </div>
      </Card>
    </div>
  );
};

export default UserDetails;

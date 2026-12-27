import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Textinput from '@/components/ui/Textinput';
import Checkbox from '@/components/ui/Checkbox';
import Select from '@/components/ui/Select';
import ReactSelect from 'react-select';
import { toast } from 'react-toastify';
import Button from '@/components/ui/Button';
import Textarea from '@/components/ui/Textarea';
import Fileinput from '@/components/ui/Fileinput';
import UserService from '@/services/UserService';
import SectorService, { sectorLabel } from '@/services/SectorService';
import RoleService from '@/services/RoleService';
import EmployeeService from '@/services/EmployeeService';
import CategoryService from '@/services/CategoryService';
import EmpSalesGroupService from '@/services/EmpSalesGroupService';
import Select2 from 'react-select';

const UpdateUser = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const params = useParams();
  const { id } = params;

  const [user, setUser] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [isBanned, setIsBanned] = useState(false);
  const [image, setImage] = useState(null);
  const [ipAddress, setIpAddress] = useState('');
  const [signature, setSignature] = useState(null);
  const [groupId, setGroupId] = useState('');
  const [groupRole, setGroupRole] = useState('');
  const [note, setNote] = useState('');

  // Options states
  const [roles, setRoles] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [categories, setCategories] = useState([]);

  const [selectedRoles, setSelectedRoles] = useState([]);
  const [selectedSectors, setSelectedSectors] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedCategories, setSelectedCategories] = useState([]);

  const [salesGroups, setSalesGroups] = useState([]);
  const [salesGroup, setSalesGroup] = useState(null);

  // UX states
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [uLoading, setULoading] = useState(false);
  const [supLoading, setSupLoading] = useState(false);

  async function getSupplements() {
    try {
      const sectorsList = await new SectorService().options();
      const rolesList = await new RoleService().options();
      const empData = await new EmployeeService().getSalesEmpList();
      const categoryList = await new CategoryService().options();
      const saleGroupData = await new EmpSalesGroupService().getAll();

      const emps = empData?.map((emp) => ({
        label: `${emp?.employeeName}`,
        value: emp?.employeeId,
      }));

      const groups = saleGroupData?.map((esg) => ({
        label: esg?.groupName,
        value: esg?.id,
      }));
      setRoles(rolesList);
      setSectors(sectorsList);
      setEmployees(emps);
      setCategories(categoryList);
      setSalesGroups(groups);
    } catch (err) {
      console.log(err);
    }
  }

  async function getOne(id) {
    try {
      const user = await new UserService().getOne(id);
      console.log({ user });
      setUser(user);
    } catch (err) {
      throw err;
    }
  }

  async function init() {
    try {
      if (user && employees.length > 0) {
        setName(user?.name);
        setUsername(user?.username);
        setEmail(user?.email);
        setIsAdmin(!!Number(user?.isAdmin));
        setIsSuperAdmin(!!Number(user?.isSuperAdmin));
        setIsBanned(!!Number(user?.isBanned));
        setIpAddress(user?.ipAddress);
        // setGroupId(user.empSalesGroup?.id || '');
        setGroupRole(user?.groupRole);
        setNote(user?.note);

        // Automatically select the employee
        const matchedEmployee = employees.find(
          (emp) => emp.value === user?.employeeId
        );
        setSelectedEmployee(matchedEmployee || null);

        const matchedGroup = salesGroups.find(
          (grp) => grp.value === user?.empSalesGroup?.id
        );
        setSalesGroup(matchedGroup || null);

        setSelectedRoles(() => {
          const tempRoles = user?.roles?.map((role) => ({
            label: role?.roleName,
            value: parseInt(role?.roleId),
          }));
          return tempRoles;
        });

        setSelectedSectors(() => {
          const tempSecs = user?.sectors?.map((sec) => ({
            // `Name (code)` — sectorCode is read-only (HRM sync).
            label: sectorLabel(sec, sec?.name ?? ""),
            value: parseInt(sec?.sectorId),
          }));
          return tempSecs;
        });

        setSelectedCategories(() => {
          const tempCates = user?.categories?.map((cate) => ({
            label: cate?.name,
            value: parseInt(cate?.productCategoryId),
          }));
          return tempCates;
        });
      }
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    getSupplements();
    getOne(id);
  }, []);

  useEffect(() => {
    init();
  }, [user, employees]); // Update when user and employees data are loaded

  async function handleUpdate(e) {
    e.preventDefault();

    setError('');
    setSuccess('');

    setLoading(true);
    try {
      const payload = {
        name,
        username,
        email,
        password,
        isAdmin: isAdmin ? '1' : '0',
        isSuperAdmin: isSuperAdmin ? '1' : '0',
        isBanned: isBanned ? '1' : '0',
        employeeId: selectedEmployee?.value || null,
        roleIds: selectedRoles?.map((role) => role?.value),
        sectorIds: selectedSectors?.map((sec) => sec?.value),
        productCategoryIds: selectedCategories?.map((cate) => cate?.value),
        image,
        ipAddress,
        signature,
        groupId: salesGroup?.value,
        groupRole,
        note,
        _method: 'PUT',
      };

      await new UserService().update(id, payload);
      const msg = t("userPage.updated");
      setSuccess(msg);

      toast.success(msg);
      navigate('/users');
    } catch (err) {
      console.log(err);
      setError(t("userPage.error"));
      toast.error(t("userPage.error"));
    }
    setLoading(false);
  }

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

      <h4>{t("userPage.updateTitle")}</h4>

      <form onSubmit={handleUpdate}>
        <div className='grid lg:grid-cols-4 grid-cols-1 gap-4 my-2'>
          <Textinput
            label={t("userPage.name")}
            placeholder={t("userPage.name")}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Textinput
            label={t("userPage.username")}
            placeholder={t("userPage.username")}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <Textinput
            label={t("userPage.email")}
            placeholder={t("userPage.email")}
            type='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Textinput
            label={t("userPage.ipAddress")}
            placeholder={t("userPage.ipAddress")}
            type='text'
            value={ipAddress}
            onChange={(e) => setIpAddress(e.target.value)}
          />
          <div>
            <Textinput
              label={t("userPage.password")}
              placeholder={t("userPage.password")}
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Checkbox
              value={showPass}
              onChange={() => setShowPass(!showPass)}
              label={t("userPage.showPassword")}
            />
          </div>

          <Checkbox
            value={isAdmin}
            label={t("userPage.admin")}
            onChange={() => setIsAdmin(!isAdmin)}
          />

          <Checkbox
            value={isSuperAdmin}
            label={t("userPage.superAdmin")}
            onChange={() => setIsSuperAdmin(!isSuperAdmin)}
          />

          <Checkbox
            value={isBanned}
            label={t("userPage.banned")}
            onChange={() => setIsBanned(!isBanned)}
          />
        </div>

        <div className='grid lg:grid-cols-3 grid-cols-1 gap-4 my-2'>
          <div>
            <label className='form-label' htmlFor='roles'>
              {t("userPage.roles")}
            </label>
            <ReactSelect
              className='react-select'
              classNamePrefix='select'
              isClearable={false}
              defaultValue={[]}
              isMulti
              placeholder={t("userPage.selectRoles")}
              noOptionsMessage={() => t("userPage.noOptions")}
              options={roles}
              value={selectedRoles}
              onChange={setSelectedRoles}
              id='roles'
            />
          </div>
          <div>
            <label className='form-label' htmlFor='sectors'>
              {t("userPage.sectors")}
            </label>
            <ReactSelect
              className='react-select'
              classNamePrefix='select'
              isClearable={false}
              defaultValue={[]}
              isMulti
              placeholder={t("userPage.selectSectors")}
              noOptionsMessage={() => t("userPage.noOptions")}
              options={sectors}
              value={selectedSectors}
              onChange={setSelectedSectors}
              id='sectors'
            />
          </div>
          <div>
            <label className='form-label' htmlFor='categories'>
              {t("userPage.productCategories")}
            </label>
            <ReactSelect
              className='react-select'
              classNamePrefix='select'
              isClearable={false}
              defaultValue={[]}
              isMulti
              placeholder={t("userPage.selectCategories")}
              noOptionsMessage={() => t("userPage.noOptions")}
              options={categories}
              value={selectedCategories}
              onChange={setSelectedCategories}
              id='categories'
            />
          </div>
        </div>
        <br />
        <div className='grid lg:grid-cols-2 grid-cols-1 gap-4 my-2'>
          <div className=''>
            <label className='form-label'>
              <span className='text-white-500 text-base'>{t("userPage.salesGroup")}</span>
            </label>
            <Select2
              className='react-select'
              classNamePrefix='select'
              placeholder={t("userPage.salesGroup")}
              noOptionsMessage={() => t("userPage.noOptions")}
              options={salesGroups}
              value={salesGroup}
              onChange={(selected) => {
                setSalesGroup(selected);
                setGroupId(selected?.value);
              }}
              isDisabled={supLoading}
              required
            />
          </div>
          <Select
            label={t("userPage.groupRole")}
            placeholder={t("userPage.groupRole")}
            options={[
              {
                label: t("userPage.zonalHead"),
                value: 'Zonal Head',
              },
              { label: t("userPage.areaManager"), value: 'Area manager' },
              { label: t("userPage.areaSalesPerson"), value: 'Area Sales Person' },
            ]}
            value={groupRole}
            onChange={(e) => setGroupRole(e.target.value)}
          />
        </div>
        <div className='grid grid-cols-2 my-2 gap-4'>
          <div>
            <label className='form-label' htmlFor='employees'>
              {t("userPage.employees")}
            </label>
            <ReactSelect
              className='react-select'
              classNamePrefix='select'
              isClearable={false}
              defaultValue={[]}
              placeholder={t("userPage.selectEmployee")}
              noOptionsMessage={() => t("userPage.noOptions")}
              options={employees}
              value={selectedEmployee}
              onChange={setSelectedEmployee}
              id='employees'
            />
          </div>
          <Textarea
            label={t("userPage.note")}
            placeholder={t("userPage.notePlaceholder")}
            type='text'
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <Fileinput
            label={image?.name || t("userPage.image")}
            selectedFile={image}
            preview
            placeholder={t("userPage.chooseFile")}
            className='my-4'
            onChange={(e) => setImage(e?.target?.files[0])}
          />
          {!image ? (
            <div className='flex justify-center'>
              <img
                className='w-[150px] h-[150px] object-cover mb-4 mx-4'
                src={user?.image}
                alt={t("userPage.userImage")}
              />
            </div>
          ) : null}
          <Fileinput
            label={signature?.name || t("userPage.signature")}
            selectedFile={signature}
            preview
            placeholder={t("userPage.chooseFile")}
            className='my-4'
            onChange={(e) => setSignature(e?.target?.files[0])}
          />
          {!signature ? (
            <div className='flex justify-center'>
              <img
                className='w-[150px] h-[150px] object-cover mb-4 mx-4'
                src={user?.signature}
                alt={t("userPage.signature")}
              />
            </div>
          ) : null}
        </div>
        <div className='flex justify-end my-2'>
          <Button
            className='my-2 btn-primary'
            type='submit'
            isLoading={loading}
          >
            {t("userPage.update")}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default UpdateUser;

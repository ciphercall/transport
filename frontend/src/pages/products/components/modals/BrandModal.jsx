import React from "react";
import Modal from "@/components/ui/Modal";
import Textinput from "@/components/ui/Textinput";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import { toast } from "react-toastify";
import BrandService from "@/services/BrandService";

export default function BrandModal({
  activeModal,
  onClose,
  newName,
  contactNumber,
  description,
  setNewName,
  setContactNumber,
  setDescription,
  getSupplements,
  setShowModal,
}) {
  return (
    <Modal
      title="Add Brand"
      activeModal={activeModal}
      onClose={onClose}
      labelClass="hidden"
    >
      <div className="space-y-3 p-3">
        <Textinput
          label="Brand Name"
          placeholder="Enter Brand Name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          required
        />
        <Textinput
          label="Contact Number"
          placeholder="Enter Contact Number"
          value={contactNumber}
          onChange={(e) => setContactNumber(e.target.value)}
          required
        />
        <Textarea
          label="Description"
          placeholder="Write description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="mt-3 flex justify-end gap-2">
          <Button text="Cancel" className="btn-outline" onClick={onClose} />
          <Button
            text="Save"
            className="btn-primary"
            onClick={async () => {
              try {
                await new BrandService().create({
                  name: newName,
                  contactNumber: contactNumber,
                  description: description,
                });
                toast.success("✅ Brand added successfully!");
                getSupplements();
                setNewName("");
                setContactNumber("");
                setDescription("");
                setShowModal(null);
              } catch {
                toast.error("Failed to add Brand");
              }
            }}
          />
        </div>
      </div>
    </Modal>
  );
}

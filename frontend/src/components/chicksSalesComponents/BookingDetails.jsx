export default function BookingDetails({ selectedBookingDetails }) {
  console.log("selectedBookingDetails", selectedBookingDetails);
  return (
    <div className="bg-accent h-28 rounded-md p-4 shadow">
      <h1 className="mb-2 text-base font-bold">Booking Details</h1>
      {selectedBookingDetails?.chicks_bookings.map((booking, index) => (
        <div key={booking.id}>
          <p className="mb-1 text-sm">
            {index + 1}. {booking.product.productName} {booking.bQty} X{" "}
            {booking.salePrice} = {booking.bQty * booking.salePrice}
          </p>
        </div>
      ))}
    </div>
  );
}

import OtherServiceDetailsPage from "../../../components/sales/OtherService/OtherServiceDetailsPage";



const OtherServicePage = () => {
  return (
    <div className="flex min-h-screen w-full items-start justify-center bg-white px-3 py-3 sm:px-3 sm:py-3 ">
      <div className="min-h-fit w-full min-w-0 max-w-375 bg-white p-0 relative">
        <OtherServiceDetailsPage />
      </div>
    </div>
  );
};

export default OtherServicePage;
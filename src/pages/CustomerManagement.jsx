
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";

import { auth } from "../firebase";
import Header from "../header/Header";
import Sidebar from "../header/Sidebar";
import Loader from "../components/Loader";
import { toast } from "react-toastify";

const CustomerManagement = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState([]);



useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
    if (!currentUser) {
      navigate("/login");
      return;
    }

    setUser(currentUser);

  const fetchCustomers = async () => {
        try {
          const token = await currentUser.getIdToken();

          const res = await axios.get(
            `${import.meta.env.VITE_API_URL}/api/customers`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          setCustomers(res.data);

        } catch (err) {
          console.error("Unable to fetch customers:", err);
        } finally {
          setLoading(false);
        }
      };

      
     fetchCustomers();

  });


  return () => unsubscribe();

}, [navigate]);


  if (loading) {
    return <Loader message="Loading Customers..."/>;
  }


const handleDelete = async(id)=>{

   const confirmDelete = window.confirm(
    "Are you sure you want to delete this customer?"
  );

   if (!confirmDelete)
   {
     return;
   }

    try {

    const currentUser = auth.currentUser;

    if (!currentUser) {
      navigate("/login");
      return;
    }

    const token = await currentUser.getIdToken();

    await axios.delete(
      `${import.meta.env.VITE_API_URL}/api/customers/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setCustomers((prev) => prev.filter((customer) => customer._id !== id));

    toast.success("Customer deleted successfully!");
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Unable to delete customer."
    );
  }
}

  return (
  <div className="min-h-screen flex bg-slate-100">

      <Sidebar />

      <div className="flex-1">
        <Header />

  <div className="p-6">

    <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">
            Customer Management
          </h1>

            <button onClick={() => navigate("/add-customer")} className="bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700"
  >
    Add Customer
  </button>
  </div>


<div className="bg-white shadow-md rounded-lg p-5">

  <p className="text-gray-600 mb-4">
      Total Customers: <b>{customers.length}</b>
    </p>

  <div className="overflow-x-auto">
    <table className="w-full border-collapse border border-gray-300">

      <thead>
        <tr className="bg-gray-100 text-left">
          <th className="border border-gray-300 px-4 py-3">Name</th>
          <th className="border border-gray-300 px-4 py-3">Email</th>
          <th className="border border-gray-300 px-4 py-3">Phone</th>
          <th className="border border-gray-300 px-4 py-3">City</th>
          <th className="border border-gray-300 px-4 py-3">Country</th>
          <th className="border border-gray-300 px-4 py-3 text-left">Actions</th>

        </tr>
      </thead>

      <tbody>
        {customers.length > 0 ? (
          customers.map((customer) => (
            <tr key={customer._id} className="hover:bg-gray-50">
              <td className="border border-gray-300 px-4 py-3">{customer.name}</td>
              <td className="border border-gray-300 px-4 py-3">{customer.email}</td>
              <td className="border border-gray-300 px-4 py-3">{customer.phone}</td>
              <td className="border border-gray-300 px-4 py-3">{customer.city}</td>
              <td className="border border-gray-300 px-4 py-3">{customer.country}</td>
                <td className="border border-gray-300 px-4 py-3">
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/edit-customer/${customer._id}`)}
            className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
          >
            Edit
          </button>

          <button
            onClick={() => handleDelete(customer._id)}
            className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="5" className="text-center p-4 border">
              No customers found.
            </td>
          </tr>
        )}
      </tbody>

    </table>
  </div>

</div>

     </div>
  </div>
</div>
);


};

export default CustomerManagement;

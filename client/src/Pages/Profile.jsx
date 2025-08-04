import { useSelector } from 'react-redux';
import { useRef, useState, useEffect } from 'react';
import { getDownloadURL, getStorage, ref, uploadBytesResumable } from 'firebase/storage';
import { app } from '../firebase';
import {
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  deleteUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  signOutUserStart,
} from '../redux/user/userSlice';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiEdit, FiTrash2, FiLogOut, FiUser, FiMail, FiLock, FiHome, FiPlusCircle } from 'react-icons/fi';

export default function Profile() {
  const fileRef = useRef(null);
  const { currentUser, loading, error } = useSelector((state) => state.user);
  const [file, setFile] = useState(undefined);
  const [filePerc, setFilePerc] = useState(0);
  const [fileUploadError, setFileUploadError] = useState(false);
  const [formData, setFormData] = useState({});
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [showListingsError, setShowListingsError] = useState(false);
  const [userListings, setUserListings] = useState([]);
  const [activeTab, setActiveTab] = useState('profile');
  const dispatch = useDispatch();

  useEffect(() => {
    if (file) {
      handleFileUpload(file);
    }
  }, [file]);

  const handleFileUpload = (file) => {
    const storage = getStorage(app);
    const fileName = new Date().getTime() + file.name;
    const storageRef = ref(storage, fileName);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setFilePerc(Math.round(progress));
      },
      () => {
        setFileUploadError(true);
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) =>
          setFormData({ ...formData, avatar: downloadURL })
        );
      }
    );
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      dispatch(updateUserStart());
      const res = await fetch(`/api/user/update/${currentUser._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(updateUserFailure(data.message));
        return;
      }
      dispatch(updateUserSuccess(data));
      setUpdateSuccess(true);
      setTimeout(() => setUpdateSuccess(false), 3000);
    } catch (error) {
      dispatch(updateUserFailure(error.message));
    }
  };

  const handleDeleteUser = async () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      try {
        dispatch(deleteUserStart());
        const res = await fetch(`/api/user/delete/${currentUser._id}`, {
          method: 'DELETE',
        });
        const data = await res.json();
        if (data.success === false) {
          dispatch(deleteUserFailure(data.message));
          return;
        }
        dispatch(deleteUserSuccess(data));
      } catch (error) {
        dispatch(deleteUserFailure(error.message));
      }
    }
  };

  const handleSignOut = async () => {
    try {
      dispatch(signOutUserStart());
      const res = await fetch('/api/auth/signout');
      const data = await res.json();
      if (data.success === false) {
        dispatch(deleteUserFailure(data.message));
        return;
      }
      dispatch(deleteUserSuccess(data));
    } catch (error) {
      dispatch(deleteUserFailure(error.message));
    }
  };

  const handleShowListings = async () => {
    try {
      setShowListingsError(false);
      const res = await fetch(`/api/user/listings/${currentUser._id}`);
      const data = await res.json();
      if (data.success === false) {
        setShowListingsError(true);
        return;
      }
      setUserListings(data);
      setActiveTab('listings');
    } catch (error) {
      setShowListingsError(true);
    }
  };

  const handleListingDelete = async (listingId) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      try {
        const res = await fetch(`/api/listing/delete/${listingId}`, {
          method: 'DELETE',
        });
        const data = await res.json();
        if (data.success === false) {
          console.log(data.message);
          return;
        }
        setUserListings((prev) => prev.filter((listing) => listing._id !== listingId));
      } catch (error) {
        console.log(error.message);
      }
    }
  };

  // Animation variants
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={fadeIn}
        className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden"
      >
        {/* Profile Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative group">
              <input
                onChange={(e) => setFile(e.target.files[0])}
                type="file"
                ref={fileRef}
                hidden
                accept="image/*"
              />
              <img
                onClick={() => fileRef.current.click()}
                src={formData.avatar || currentUser.avatar}
                alt="profile"
                className="h-24 w-24 rounded-full object-cover cursor-pointer border-4 border-white shadow-lg group-hover:opacity-80 transition-opacity"
              />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <FiEdit className="text-white text-2xl" />
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-bold">{currentUser.username}</h1>
              <p className="text-blue-100">{currentUser.email}</p>
              <div className="mt-2">
                {fileUploadError ? (
                  <span className="text-red-300 text-sm">
                    {"Error uploading image (must be <2MB)"}
                  </span>
                ) : filePerc > 0 && filePerc < 100 ? (
                  <div className="w-full bg-blue-200 rounded-full h-2.5">
                    <div 
                      className="bg-blue-600 h-2.5 rounded-full" 
                      style={{ width: `${filePerc}%` }}
                    ></div>
                  </div>
                ) : filePerc === 100 ? (
                  <span className="text-green-300 text-sm">Image uploaded successfully!</span>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${activeTab === 'profile' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              Profile Settings
            </button>
            <button
              onClick={handleShowListings}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${activeTab === 'listings' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              My Listings
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'profile' ? (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeIn}
            >
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center border-b border-gray-200 pb-2">
                    <FiUser className="text-gray-400 mr-3" />
                    <input
                      type="text"
                      placeholder="Username"
                      defaultValue={currentUser.username}
                      id="username"
                      className="flex-1 outline-none text-gray-700"
                      onChange={handleChange}
                    />
                  </div>
                  <div className="flex items-center border-b border-gray-200 pb-2">
                    <FiMail className="text-gray-400 mr-3" />
                    <input
                      type="email"
                      placeholder="Email"
                      id="email"
                      defaultValue={currentUser.email}
                      className="flex-1 outline-none text-gray-700"
                      onChange={handleChange}
                    />
                  </div>
                  <div className="flex items-center border-b border-gray-200 pb-2">
                    <FiLock className="text-gray-400 mr-3" />
                    <input
                      type="password"
                      placeholder="New Password"
                      onChange={handleChange}
                      id="password"
                      className="flex-1 outline-none text-gray-700"
                    />
                  </div>
                </div>

                {error && (
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-red-500 text-sm"
                  >
                    {error}
                  </motion.p>
                )}

                {updateSuccess && (
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-green-500 text-sm"
                  >
                    Profile updated successfully!
                  </motion.p>
                )}

                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <button
                    disabled={loading}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-70 flex items-center justify-center"
                  >
                    {loading ? (
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : null}
                    {loading ? 'Updating...' : 'Update Profile'}
                  </button>

                  <Link
                    to="/create-listing"
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <FiPlusCircle />
                    Create Listing
                  </Link>
                </div>
              </form>

              <div className="mt-8 pt-6 border-t border-gray-200 flex flex-col sm:flex-row justify-between gap-4">
                <button
                  onClick={handleSignOut}
                  className="flex items-center justify-center gap-2 text-gray-600 hover:text-red-600 transition-colors"
                >
                  <FiLogOut />
                  Sign Out
                </button>
                <button
                  onClick={handleDeleteUser}
                  className="flex items-center justify-center gap-2 text-red-600 hover:text-red-800 transition-colors"
                >
                  <FiTrash2 />
                  Delete Account
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeIn}
            >
              {showListingsError && (
                <p className="text-red-500 mb-4">Error loading listings</p>
              )}

              {userListings && userListings.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-semibold text-gray-800">Your Listings</h3>
                    <span className="text-sm text-gray-500">{userListings.length} properties</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {userListings.map((listing) => (
                      <motion.div
                        key={listing._id}
                        whileHover={{ y: -5 }}
                        className="border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                      >
                        <Link to={`/listing/${listing._id}`} className="block">
                          <div className="flex">
                            <div className="w-1/3">
                              <img
                                src={listing.imageUrls[0]}
                                alt="listing cover"
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="w-2/3 p-4">
                              <h4 className="font-medium text-gray-900 truncate">{listing.name}</h4>
                              <p className="text-sm text-gray-500 mt-1">${listing.regularPrice.toLocaleString()}</p>
                              <div className="flex items-center mt-2 text-sm text-gray-500">
                                <FiHome className="mr-1" />
                                {listing.type === 'rent' ? 'For Rent' : 'For Sale'}
                              </div>
                            </div>
                          </div>
                        </Link>
                        <div className="border-t border-gray-200 px-4 py-3 flex justify-end gap-4">
                          <Link to={`/update-listing/${listing._id}`}>
                            <button className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-sm">
                              <FiEdit size={14} />
                              Edit
                            </button>
                          </Link>
                          <button
                            onClick={() => handleListingDelete(listing._id)}
                            className="text-red-600 hover:text-red-800 flex items-center gap-1 text-sm"
                          >
                            <FiTrash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <FiHome className="text-gray-400 text-3xl" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No listings yet</h3>
                  <p className="text-gray-500 mb-6">You haven't created any property listings</p>
                  <Link
                    to="/create-listing"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    <FiPlusCircle className="mr-2" />
                    Create your first listing
                  </Link>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
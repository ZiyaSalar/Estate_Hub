import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ListingItem from '../components/ListingItem';

export default function Search() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarData, setSidebarData] = useState({
    searchTerm: '',
    type: 'all',
    offer: false,
    parking: false,
    furnished: false,
    sort: 'created_at',
    order: 'desc',
  });
  const [loading, setLoading] = useState(false);
  const [listings, setListings] = useState([]);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchTermFromUrl = urlParams.get('searchTerm');
    const typeFromUrl = urlParams.get('type');
    const offerFromUrl = urlParams.get('offer');
    const parkingFromUrl = urlParams.get('parking');
    const furnishedFromUrl = urlParams.get('furnished');
    const sortFromUrl = urlParams.get('sort');
    const orderFromUrl = urlParams.get('order');

    setSidebarData({
      searchTerm: searchTermFromUrl || '',
      type: typeFromUrl || 'all',
      offer: offerFromUrl === 'true',
      parking: parkingFromUrl === 'true',
      furnished: furnishedFromUrl === 'true',
      sort: sortFromUrl || 'created_at',
      order: orderFromUrl || 'desc',
    });
  }, [location.search]);

  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      const searchQuery = new URLSearchParams();

      searchQuery.set('searchTerm', sidebarData.searchTerm);
      searchQuery.set('type', sidebarData.type);
      searchQuery.set('offer', sidebarData.offer);
      searchQuery.set('parking', sidebarData.parking);
      searchQuery.set('furnished', sidebarData.furnished);
      searchQuery.set('sort', sidebarData.sort);
      searchQuery.set('order', sidebarData.order);

      navigate(`/search?${searchQuery.toString()}`);

      try {
        const res = await fetch(`/api/listing/search?${searchQuery.toString()}`);
        const data = await res.json();
        setListings(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, [sidebarData]);

  const handleChange = (e) => {
    const { id, value, checked, type } = e.target;
    if (type === 'checkbox') {
      setSidebarData((prev) => ({ ...prev, [id]: checked }));
    } else {
      setSidebarData((prev) => ({ ...prev, [id]: value }));
    }
  };

  return (
    <div className='flex flex-col md:flex-row'>
      {/* Sidebar */}
      <div className='p-4 border-b md:border-r md:min-h-screen w-full md:w-80'>
        <form className='flex flex-col gap-4'>
          <input
            type='text'
            placeholder='Search...'
            id='searchTerm'
            value={sidebarData.searchTerm}
            onChange={handleChange}
            className='border p-2 rounded-md'
          />
          <select
            id='type'
            value={sidebarData.type}
            onChange={handleChange}
            className='border p-2 rounded-md'
          >
            <option value='all'>All Types</option>
            <option value='rent'>For Rent</option>
            <option value='sale'>For Sale</option>
          </select>

          <div className='flex flex-col'>
            <label className='font-semibold text-gray-700 mb-2'>Features</label>
            <div className='grid grid-cols-1 gap-2'>
              <label className='flex items-center gap-2 p-2 border rounded-md hover:shadow-sm cursor-pointer'>
                <input
                  type='checkbox'
                  id='offer'
                  checked={sidebarData.offer}
                  onChange={handleChange}
                />
                Offer Available
              </label>
              <label className='flex items-center gap-2 p-2 border rounded-md hover:shadow-sm cursor-pointer'>
                <input
                  type='checkbox'
                  id='parking'
                  checked={sidebarData.parking}
                  onChange={handleChange}
                />
                Parking
              </label>
              <label className='flex items-center gap-2 p-2 border rounded-md hover:shadow-sm cursor-pointer'>
                <input
                  type='checkbox'
                  id='furnished'
                  checked={sidebarData.furnished}
                  onChange={handleChange}
                />
                Furnished
              </label>
            </div>
          </div>

          <div className='flex items-center justify-between gap-4'>
            <select
              id='sort'
              value={sidebarData.sort}
              onChange={handleChange}
              className='border p-2 rounded-md w-full'
            >
              <option value='regularPrice'>Price</option>
              <option value='created_at'>Date</option>
            </select>
            <select
              id='order'
              value={sidebarData.order}
              onChange={handleChange}
              className='border p-2 rounded-md w-full'
            >
              <option value='desc'>Descending</option>
              <option value='asc'>Ascending</option>
            </select>
          </div>
        </form>
      </div>

      {/* Listings Area */}
      <div className='flex-1 p-4'>
        {loading ? (
          <div className='flex justify-center items-center h-64'>
            <div className='w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin-slow'></div>
          </div>
        ) : listings.length > 0 ? (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
            {listings.map((listing) => (
              <ListingItem key={listing._id} listing={listing} />
            ))}
          </div>
        ) : (
          <p className='text-center text-gray-600 mt-10'>No listings found.</p>
        )}
      </div>
    </div>
  );
}

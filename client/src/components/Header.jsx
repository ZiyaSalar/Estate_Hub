import { FaSearch, FaHome, FaInfoCircle, FaUser } from 'react-icons/fa';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tooltip } from '@mui/material';
import { styled } from '@mui/system';

const StyledHeader = styled('header')(({ theme }) => ({
  background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
  boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
  backdropFilter: 'blur(8px)',
  position: 'sticky',
  top: 0,
  zIndex: 1000,
}));

const LogoText = styled('span')({
  fontFamily: "'Montserrat', sans-serif",
  fontWeight: 800,
  letterSpacing: '1px',
  transition: 'all 0.3s ease',
});

export default function Header() {
  const { currentUser } = useSelector((state) => state.user);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = (e) => {
    e.preventDefault();
    const urlParams = new URLSearchParams(window.location.search);
    urlParams.set('searchTerm', searchTerm);
    const searchQuery = urlParams.toString();
    navigate(`/search?${searchQuery}`);
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchTermFromUrl = urlParams.get('searchTerm');
    if (searchTermFromUrl) {
      setSearchTerm(searchTermFromUrl);
    }
  }, [location.search]);

  return (
    <StyledHeader>
      <div className='flex justify-between items-center max-w-7xl mx-auto p-4'>
        <Link to='/'>
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className='flex items-center'
          >
            <LogoText className='text-2xl sm:text-3xl text-white'>
              <span className='text-blue-200'>Estate</span>
              <span className='text-white'>Hub</span>
            </LogoText>
          </motion.div>
        </Link>

        <motion.form
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          onSubmit={handleSubmit}
          className={`bg-white/20 p-2 rounded-full flex items-center transition-all duration-300 ${isSearchFocused ? 'ring-2 ring-white/50' : ''}`}
        >
          <input
            type='text'
            placeholder='Search properties...'
            className='bg-transparent focus:outline-none w-32 sm:w-64 text-white placeholder-blue-100 px-3 py-1'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
          />
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className='p-2 rounded-full bg-blue-500 text-white'
          >
            <FaSearch />
          </motion.button>
        </motion.form>

        <motion.ul 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className='flex gap-4 items-center'
        >
          <Tooltip title="Home" arrow>
            <Link to='/'>
              <motion.li 
                whileHover={{ scale: 1.1, y: -2 }}
                className='text-white hover:text-blue-200 transition-colors duration-200 hidden sm:flex items-center gap-1'
              >
                <FaHome className='text-lg' />
                <span className='hidden md:inline'>Home</span>
              </motion.li>
            </Link>
          </Tooltip>

          <Tooltip title="About" arrow>
            <Link to='/about'>
              <motion.li 
                whileHover={{ scale: 1.1, y: -2 }}
                className='text-white hover:text-blue-200 transition-colors duration-200 hidden sm:flex items-center gap-1'
              >
                <FaInfoCircle className='text-lg' />
                <span className='hidden md:inline'>About</span>
              </motion.li>
            </Link>
          </Tooltip>

          <Tooltip title={currentUser ? "Profile" : "Sign In"} arrow>
            <Link to='/profile'>
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className='flex items-center'
              >
                {currentUser ? (
                  <AnimatePresence mode='wait'>
                    <motion.img
                      key={currentUser._id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.3 }}
                      className='rounded-full h-8 w-8 object-cover border-2 border-white'
                      src={currentUser.avatar}
                      alt='profile'
                    />
                  </AnimatePresence>
                ) : (
                  <motion.div 
                    className='text-white hover:text-blue-200 flex items-center gap-1'
                    whileHover={{ y: -2 }}
                  >
                    <FaUser className='text-lg' />
                    <span className='hidden md:inline'>Sign In</span>
                  </motion.div>
                )}
              </motion.div>
            </Link>
          </Tooltip>
        </motion.ul>
      </div>
    </StyledHeader>
  );
}
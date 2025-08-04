import React from 'react'
import { motion } from 'framer-motion'
import { FaHome, FaHandshake, FaUsers } from 'react-icons/fa'

export default function About() {
  return (
    <div className='py-20 px-6 max-w-7xl mx-auto bg-gradient-to-b from-white to-blue-50 rounded-xl shadow-lg'>
      <motion.h1
        className='text-4xl md:text-5xl font-extrabold text-center text-slate-800 mb-10'
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        About <span className='text-blue-600'>Estate Hub</span>
      </motion.h1>

      <div className='grid md:grid-cols-3 gap-10 text-slate-700'>
        <motion.div
          className='bg-white rounded-lg shadow-md p-6 text-center hover:shadow-xl transition-shadow'
          whileHover={{ scale: 1.03 }}
        >
          <FaHome className='text-4xl mx-auto text-blue-500 mb-4' />
          <h2 className='text-xl font-semibold mb-2'>Who We Are</h2>
          <p>
            A top real estate agency helping clients buy, sell, and rent properties in the best neighborhoods with ease and confidence.
          </p>
        </motion.div>

        <motion.div
          className='bg-white rounded-lg shadow-md p-6 text-center hover:shadow-xl transition-shadow'
          whileHover={{ scale: 1.03 }}
          transition={{ delay: 0.1 }}
        >
          <FaHandshake className='text-4xl mx-auto text-green-500 mb-4' />
          <h2 className='text-xl font-semibold mb-2'>Our Mission</h2>
          <p>
            Deliver expert advice, personalized service, and market insights to help you reach your real estate goals smoothly.
          </p>
        </motion.div>

        <motion.div
          className='bg-white rounded-lg shadow-md p-6 text-center hover:shadow-xl transition-shadow'
          whileHover={{ scale: 1.03 }}
          transition={{ delay: 0.2 }}
        >
          <FaUsers className='text-4xl mx-auto text-purple-500 mb-4' />
          <h2 className='text-xl font-semibold mb-2'>Our Team</h2>
          <p>
            Experienced, knowledgeable, and dedicated agents who make your buying or selling experience smooth and memorable.
          </p>
        </motion.div>
      </div>
    </div>
  )
}

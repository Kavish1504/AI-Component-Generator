import React, { useState, useEffect } from 'react'
import { MdSunny, MdNightlight } from "react-icons/md";
import { FaUser } from "react-icons/fa";
import { IoSettingsSharp } from "react-icons/io5";

const Navbar = () => {
  const [darkMode, setDarkMode] = useState(true);

  // Load theme preference on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('genui_theme');
    if (savedTheme) {
      const isDark = savedTheme === 'dark';
      setDarkMode(isDark);
      applyTheme(isDark);
    }
  }, []);

  const applyTheme = (isDark) => {
    const root = document.documentElement;
    
    if (isDark) {
      // Dark mode
      root.style.setProperty('--primary-bg', '#09090B');
      root.style.setProperty('--secondary-bg', '#141319');
      root.style.setProperty('--tertiary-bg', '#17171C');
      root.style.setProperty('--text-color', '#ffffff');
      root.style.setProperty('--text-secondary', '#9ca3af');
      root.style.setProperty('--border-color', '#1f2937');
      root.style.setProperty('--input-bg', '#09090B');
      root.style.setProperty('--hover-bg', '#1f1f1f');
      
      document.body.style.backgroundColor = '#09090B';
      document.body.style.color = '#ffffff';
      document.body.setAttribute('data-theme', 'dark');
    } else {
      // Light mode
      root.style.setProperty('--primary-bg', '#ffffff');
      root.style.setProperty('--secondary-bg', '#f9fafb');
      root.style.setProperty('--tertiary-bg', '#f3f4f6');
      root.style.setProperty('--text-color', '#1f2937');
      root.style.setProperty('--text-secondary', '#6b7280');
      root.style.setProperty('--border-color', '#e5e7eb');
      root.style.setProperty('--input-bg', '#ffffff');
      root.style.setProperty('--hover-bg', '#f3f4f6');
      
      document.body.style.backgroundColor = '#ffffff';
      document.body.style.color = '#1f2937';
      document.body.setAttribute('data-theme', 'light');
    }

    // Force update all styled elements
    updateAllElements(isDark);
  };

  const updateAllElements = (isDark) => {
    // Update left and right panels
    const panels = document.querySelectorAll('.left, .right');
    panels.forEach(panel => {
      panel.style.backgroundColor = isDark ? '#141319' : '#f9fafb';
      panel.style.color = isDark ? '#ffffff' : '#1f2937';
      if (!isDark) {
        panel.style.border = '1px solid #e5e7eb';
      } else {
        panel.style.border = 'none';
      }
    });

    // Update all backgrounds
    const bgElements = document.querySelectorAll('.bg-\\[\\#09090B\\], .bg-\\[\\#141319\\], .bg-\\[\\#17171C\\]');
    bgElements.forEach(el => {
      if (el.classList.contains('bg-\\[\\#09090B\\]') || el.classList.contains('bg-\\[\\#141319\\]')) {
        el.style.backgroundColor = isDark ? '#141319' : '#f9fafb';
      } else {
        el.style.backgroundColor = isDark ? '#17171C' : '#f3f4f6';
      }
      el.style.color = isDark ? '#ffffff' : '#1f2937';
    });

    // Update textareas and inputs
    const inputs = document.querySelectorAll('textarea, input[type="text"]');
    inputs.forEach(input => {
      input.style.backgroundColor = isDark ? '#09090B' : '#ffffff';
      input.style.color = isDark ? '#ffffff' : '#1f2937';
      input.style.border = isDark ? '1px solid #1f2937' : '1px solid #e5e7eb';
    });

    // Update buttons (except gradient buttons)
    const buttons = document.querySelectorAll('button:not(.bg-gradient-to-r)');
    buttons.forEach(btn => {
      if (!btn.className.includes('gradient')) {
        btn.style.color = isDark ? '#ffffff' : '#1f2937';
      }
    });

    // Update top bars
    const topBars = document.querySelectorAll('.top, .top-2');
    topBars.forEach(bar => {
      bar.style.backgroundColor = isDark ? '#17171C' : '#f3f4f6';
      bar.style.color = isDark ? '#ffffff' : '#1f2937';
      bar.style.borderBottom = isDark ? '1px solid #1f2937' : '1px solid #e5e7eb';
    });

    // Update tab buttons
    const tabButtons = document.querySelectorAll('.btn');
    tabButtons.forEach(btn => {
      btn.style.color = isDark ? '#ffffff' : '#1f2937';
      if (btn.style.backgroundColor && !btn.style.backgroundColor.includes('gradient')) {
        btn.style.backgroundColor = isDark ? '#333' : '#e5e7eb';
      }
    });

    // Update text colors
    const textElements = document.querySelectorAll('p, h1, h2, h3, h4, h5, span');
    textElements.forEach(el => {
      if (!el.className.includes('bg-clip-text') && !el.className.includes('gradient')) {
        el.style.color = isDark ? '#ffffff' : '#1f2937';
      }
    });

    // Update gray text
    const grayText = document.querySelectorAll('.text-gray-400, .text-\\[gray\\]');
    grayText.forEach(el => {
      el.style.color = isDark ? '#9ca3af' : '#6b7280';
    });

    // Update borders
    const borders = document.querySelectorAll('.border-gray-800, .border-zinc-800');
    borders.forEach(el => {
      el.style.borderColor = isDark ? '#1f2937' : '#e5e7eb';
    });

    // Update navbar border
    const nav = document.querySelector('.nav');
    if (nav) {
      nav.style.borderBottomColor = isDark ? '#1f2937' : '#e5e7eb';
    }
  };

  const toggleTheme = () => {
    const newTheme = !darkMode;
    setDarkMode(newTheme);
    applyTheme(newTheme);
    localStorage.setItem('genui_theme', newTheme ? 'dark' : 'light');
  };

  return (
    <>
      <div className="nav flex items-center justify-between px-[100px] h-[90px] border-b-[1px] border-gray-800">
        <div className="logo">
          <h3 className='font-[700] text-[25px] 
          bg-[conic-gradient(at_top,_var(--tw-gradient-stops))] from-purple-400 to-purple-500 
          bg-clip-text text-transparent'>GenUI</h3>
        </div>
        <div className="icons flex gap-[15px] items-center">
          <div 
            className="icon cursor-pointer transition-transform hover:scale-110 active:scale-95"
            onClick={toggleTheme}
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {darkMode ? <MdSunny /> : <MdNightlight />}
          </div>
          <div className="icon cursor-pointer transition-transform hover:scale-110 active:scale-95" title="Profile">
            <FaUser />
          </div>
          <div className="icon cursor-pointer transition-transform hover:scale-110 active:scale-95" title="Settings">
            <IoSettingsSharp />
          </div>
        </div>
      </div>
    </>
  )
}

export default Navbar
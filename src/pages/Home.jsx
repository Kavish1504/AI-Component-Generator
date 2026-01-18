import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar.jsx";
import Select from "react-select";
import { BsStars } from "react-icons/bs";
import { FaCode, FaHistory, FaMobileAlt, FaTabletAlt, FaDesktop } from "react-icons/fa";
import Editor from "@monaco-editor/react";
import { IoCloseSharp, IoCopy } from "react-icons/io5";
import { BiExport } from "react-icons/bi";
import { ImNewTab } from "react-icons/im";
import { HiOutlineRefresh } from "react-icons/hi";
import { GoogleGenAI } from "@google/genai";
import { ClipLoader } from "react-spinners";
import { toast } from "react-toastify";
import { MdDelete, MdEdit } from "react-icons/md";
import { SiCodepen, SiStackblitz } from "react-icons/si";

const Home = () => {
  const options = [
    { value: "html-css", label: "HTML + CSS" },
    { value: "html-tailwind", label: "HTML + Tailwind CSS" },
    { value: "html-bootstrap", label: "HTML + Bootstrap" },
    { value: "html-css-js", label: "HTML + CSS + JS" },
    {
      value: "html-tailwind-bootstrap",
      label: "HTML + Tailwind CSS + Bootstrap",
    },
  ];

  const [outputscreen, setoutputscreen] = useState(false);
  const [tab, settab] = useState(1);
  const [prompt, setprompt] = useState("");
  const [framework, setframework] = useState(options[0]);
  const [code, setcode] = useState("");
  const [loading, setloading] = useState(false);
  const [isNewTabOpen, setisNewTabOpen] = useState(false);

  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [deviceMode, setDeviceMode] = useState("desktop"); // desktop, tablet, mobile
  const [componentName, setComponentName] = useState("");
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [savedComponents, setSavedComponents] = useState([]);
  const [showTemplates, setShowTemplates] = useState(false);

  const templates = [
    {
      name: "Hero Section",
      prompt: "Create a modern hero section with a gradient background, heading, subheading, and two CTA buttons",
      framework: "html-tailwind"
    },
    {
      name: "Pricing Cards",
      prompt: "Create three pricing cards with hover effects, features list, and a call-to-action button",
      framework: "html-tailwind"
    },
    {
      name: "Contact Form",
      prompt: "Create a contact form with name, email, message fields, and a submit button with validation",
      framework: "html-css-js"
    },
    {
      name: "Navigation Bar",
      prompt: "Create a responsive navigation bar with logo, menu items, and a hamburger menu for mobile",
      framework: "html-tailwind"
    }
  ];

  useEffect(() => {
    const saved = localStorage.getItem("genui_saved_components");
    if (saved) {
      setSavedComponents(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    const savedHistory = localStorage.getItem("genui_history");
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  function extractcode(response) {
    const match = response.match(/```(?:\w+)?\n?([\s\S]*?)```/);
    return match ? match[1].trim() : response.trim();
  }

  const ai = new GoogleGenAI({
    apiKey: "Your API KEY",
  });

  async function getResponse() {
    // if (!prompt.trim()) return toast.error("Please describe your component first");

    try {
      setloading(true);
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-lite",
        contents: `
     You are an experienced programmer with expertise in web development and UI/UX design. You create modern, animated, and fully responsive UI components. You are highly skilled in HTML, CSS, Tailwind CSS, Bootstrap, JavaScript, React, Next.js, Vue.js, Angular, and more.

Now, generate a UI component for: ${prompt}  
Framework to use: ${framework.value}  

Requirements:  
- The code must be clean, well-structured, and easy to understand.  
- Optimize for SEO where applicable.  
- Focus on creating a modern, animated, and responsive UI design.  
- Include high-quality hover effects, shadows, animations, colors, and typography.  
- Return ONLY the code, formatted properly in **Markdown fenced code blocks**.  
- Do NOT include explanations, text, comments, or anything else besides the code.  
- And give the whole code in a single HTML file.
      `,
      });
      const generatedCode = extractcode(response.text)
      setcode(generatedCode);
      setoutputscreen(true);

      const newHistoryItem={
        id:Date.now(),
        prompt,
        framework:framework.value,
        code:generatedCode,
        timestamp:new Date.toISOString(),
      };

      const updatedHistory = [newHistoryItem,...history].slice(0,20)
      setHistory(updatedHistory)
      localStorage.setItem("genui_history",JSON.stringify(updatedHistory))

    } catch (error) {
      console.error(error);
      toast.error("Something went wrong while generating code");
    } finally {
      setloading(false);
    }
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Code Copied to Clipboard");
    } catch (err) {
      console.error("Failed to copy: ", err);
      toast.error("Failed to Copy");
    }
  };

  const downloadFile = () => {
    const fileName = "GenUI-Code.html";
    const blob = new Blob([code], { type: "text/plain" });
    let url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("File Downloaded");
  };

   const saveComponent = () => {
    if (!componentName.trim()) {
      toast.error("Please enter a component name");
      return;
    }

    const newComponent = {
      id: Date.now(),
      name: componentName,
      prompt,
      framework: framework.value,
      code,
      timestamp: new Date().toISOString(),
    };

    const updated = [newComponent, ...savedComponents];
    setSavedComponents(updated);
    localStorage.setItem("genui_saved_components", JSON.stringify(updated));
    setShowSaveModal(false);
    setComponentName("");
    toast.success("Component saved successfully!");
  };

  const loadFromHistory = (item) => {
    setprompt(item.prompt);
    setframework(options.find(opt => opt.value === item.framework) || options[0]);
    setcode(item.code);
    setoutputscreen(true);
    setShowHistory(false);
    toast.info("Loaded from history");
  };

  const loadSavedComponent = (component) => {
    setprompt(component.prompt);
    setframework(options.find(opt => opt.value === component.framework) || options[0]);
    setcode(component.code);
    setoutputscreen(true);
    toast.info("Component loaded");
  };

  const deleteHistoryItem = (id)=>{
    const updated = history.filter(item=>item.id!=id)
    setHistory(updated);
    localStorage.setItem("genui_history",JSON.stringify(updated));
    toast.success("Deleted from History")
  }

  const deleteSavedComponent = (id) => {
    const updated = savedComponents.filter(item => item.id !== id);
    setSavedComponents(updated);
    localStorage.setItem("genui_saved_components", JSON.stringify(updated));
    toast.success("Component deleted");
  };

  const exportToCodePen = ()=>{
    const data={
      title:componentName || "GenUI Component",
      html:code,
      css:"",
      js:""
    };

    const form=document.createElement("form")
    form.action = "https://codepen.io/pen/define";
    form.method = "POST"
    form.target = "_blank"

    const input = document.createElement("input")
    input.type="hidden"
    input.name = "data"
    input.value = JSON.stringify(data)

    form.appendChild(input)
    document.body.appendChild(form)
    form.submit()
    document.body.removeChild(form)
  };

  const loadTemplate = (template)=>{
    setprompt(template.prompt)
    setframework(options.find(opt=>opt.value === template.framework) || options[0])
    setShowTemplates(false)
    toast.info(`Template "${template.name}" loaded`)
  }
  const getDeviceWidth = () => {
    switch (deviceMode) {
      case "mobile": return "375px";
      case "tablet": return "768px";
      default: return "100%";
    }
  };

  return (
    <div>
      <Navbar />
      <div className="flex items-center px-[100px] justify-between gap-[30px]">
        <div className="left bg-[#141319] mt-5 h-[auto] py-[30px] rounded-xl w-[50%] p-[20px]">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[20px] bg-[conic-gradient(at_top,_var(--tw-gradient-stops))] from-purple-400 to-purple-500 bg-clip-text text-transparent">
              AI Component generator
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => setShowTemplates(!showTemplates)}
                className="px-3 py-2 text-sm rounded-lg bg-[#09090B] hover:bg-[#1f1f1f] transition-all font-semibold"
              >
                Templates
              </button>
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="px-3 py-2 text-sm rounded-lg bg-[#09090B] hover:bg-[#1f1f1f] transition-all flex items-center gap-2 font-semibold"
              >
                <FaHistory /> History
              </button>
            </div>
          </div>


          <p className="text-[15px] text-[gray] mt-2">
            Describe your component and let AI create it for you
          </p>

          {showTemplates && (
            <div className="mt-4 p-4 bg-[#09090B] rounded-xl">
              <h4 className="font-semibold mb-3">Quick Templates</h4>
              <div className="grid grid-cols-2 gap-2">
                {templates.map((template, idx) => (
                  <button
                    key={idx}
                    onClick={() => loadTemplate(template)}
                    className="p-3 text-left bg-gradient-to-r from-purple-400 to-purple-600 hover:bg-[#1f1f1f] rounded-lg transition-all text-sm"
                  >
                    {template.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showHistory && (
            <div className="mt-4 p-4 bg-[#09090B] rounded-xl max-h-[300px] overflow-y-auto">
              <h4 className="font-semibold mb-3">Recent History</h4>
              {history.length === 0 ? (
                <p className="text-gray-400 text-sm">No history yet</p>
              ) : (
                <div className="space-y-2">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-[#141319] rounded-lg hover:bg-[#1f1f1f] transition-all"
                    >
                      <div className="flex items-start justify-between">
                        <div
                          className="flex-1 cursor-pointer"
                          onClick={() => loadFromHistory(item)}
                        >
                          <p className="text-sm font-medium truncate">
                            {item.prompt.substring(0, 50)}...
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(item.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                        <button
                          onClick={() => deleteHistoryItem(item.id)}
                          className="text-red-400 hover:text-red-300 ml-2"
                        >
                          <MdDelete />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <p className="text-[15px] font-[700] mt-4">Frameworks</p>

          <Select
            className="mt-2"
            options={options}
            theme={(theme) => ({
              ...theme,
              colors: {
                ...theme.colors,
                primary25: "#333", // option hover
                primary: "#5e5ce6", // focus border
                neutral0: "#1f1f1f", // background
                neutral80: "#fff", // text
              },
            })}
            styles={{
              control: (provided) => ({
                ...provided,
                backgroundColor: "#1f1f1f",
                borderColor: "#444",
                color: "#fff",
              }),
              menu: (provided) => ({
                ...provided,
                backgroundColor: "#1f1f1f",
              }),
              option: (provided, state) => ({
                ...provided,
                backgroundColor: state.isFocused ? "#333" : "#1f1f1f",
                color: "#fff",
                cursor: "pointer",
              }),
              singleValue: (provided) => ({
                ...provided,
                color: "#fff",
              }),
              input: (provided) => ({
                ...provided,
                color: "#fff",
              }),
            }}
            onChange={(e) => {
              setframework(e.value);
            }}
          />

          <p className="text-[15px] font-[700] mt-5">Describe your component</p>
          <textarea
            onChange={(e) => setprompt(e.target.value)}
            value={prompt}
            className="w-full min-h-[200px] rounded-xl bg-[#09090B] mt-3 p-[10px]"
            placeholder="Describe your component"
          ></textarea>
          <div className="flex items-center justify-between mt-3">
            <p className="text-gray-400 text-sm">
              Click on generate button to get your code
            </p>
            <button
              onClick={getResponse}
              className="flex items-center p-3 rounded-lg border-0 bg-gradient-to-r from-purple-400 to-purple-600 px-5 gap-2 transition-all hover:opacity-80 hover:scale-105 active:scale-95"
            >
              {loading === false ? (
                <>
                  <i>
                    <BsStars />
                  </i>
                </>
              ) : (
                ""
              )}
              {loading == true ? (
                <>
                  <>
                    <ClipLoader color="white" size={20} />
                  </>
                </>
              ) : (
                ""
              )}
              Generate
            </button>
          </div>

          {/* Saved Components */}
          {savedComponents.length > 0 && (
            <div className="mt-6">
              <h4 className="font-semibold mb-3">Saved Components</h4>
              <div className="space-y-2 max-h-[200px] overflow-y-auto">
                {savedComponents.map((comp) => (
                  <div
                    key={comp.id}
                    className="p-3 bg-[#09090B] rounded-lg hover:bg-[#1f1f1f] transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className="flex-1 cursor-pointer"
                        onClick={() => loadSavedComponent(comp)}
                      >
                        <p className="text-sm font-medium">{comp.name}</p>
                        <p className="text-xs text-gray-400">
                          {new Date(comp.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteSavedComponent(comp.id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <MdDelete />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        <div className="right relative bg-[#141319] mt-5 h-[80vh] w-[50%] rounded-xl overflow-hidden">
          {outputscreen === false ? (
            <>
              <div className="skeleton flex w-full h-full items-center flex-col justify-center">
                <div className="circle flex items-center justify-center text-[30px] w-[70px] h-[70px] p-[20px] rounded-[50%] bg-gradient-to-r from-purple-400 to-purple-600">
                  <FaCode />
                </div>
                <p className="text-[16px] text-[gray] mt-3">
                  Your Component Code will appear here
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="top bg-[#17171C] w-full h-[60px] flex items-center gap-[15px] px-[20px]">
                <button
                  onClick={() => settab(1)}
                  className={`btn w-[50%] p-[10px] rounded-xl cursor-pointer transition-all ${
                    tab === 1 ? "bg-[#333]" : ""
                  }`}
                >
                  Code
                </button>
                <button
                  onClick={() => settab(2)}
                  className={`btn w-[50%] p-[10px] rounded-xl cursor-pointer transition-all ${
                    tab === 2 ? "bg-[#333]" : ""
                  }`}
                >
                  Preview
                </button>
              </div>

              <div className="top-2 bg-[#17171C] w-full h-[60px] flex items-center gap-[15px] px-[20px] justify-between">
                <div className="left">
                  <p className="font-bold">Code Editor</p>
                </div>
                <div className="right flex items-center gap-[10px]">
                  {tab === 1 ? (
                    <>
                      <button
                        onClick={copyCode}
                        className="copy w-[40px] h-[40px] rounded-xl border-zinc-800 border-[1px] flex items-center justify-center transition-all hover:bg-[#333]"
                      >
                        <IoCopy />
                      </button>
                      <button
                        onClick={() => setShowSaveModal(true)}
                        className="w-[40px] h-[40px] rounded-xl border-zinc-800 border-[1px] flex items-center justify-center transition-all hover:bg-[#333]"
                        title="Save Component"
                      >
                        <MdEdit />
                      </button>
                      <button
                        onClick={exportToCodePen}
                        className="w-[40px] h-[40px] rounded-xl border-zinc-800 border-[1px] flex items-center justify-center transition-all hover:bg-[#333]"
                        title="Export to CodePen"
                      >
                        <SiCodepen />
                      </button>
                      <button
                        onClick={downloadFile}
                        className="export w-[40px] h-[40px] rounded-xl border-zinc-800 border-[1px] flex items-center justify-center transition-all hover:bg-[#333]"
                        title="Download"
                      >
                        <BiExport />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setDeviceMode("mobile")}
                        className={`w-[40px] h-[40px] rounded-xl border-zinc-800 border-[1px] flex items-center justify-center transition-all hover:bg-[#333] ${
                          deviceMode === "mobile" ? "bg-[#333]" : ""
                        }`}
                        title="Mobile View"
                      >
                        <FaMobileAlt />
                      </button>
                      <button
                        onClick={() => setDeviceMode("tablet")}
                        className={`w-[40px] h-[40px] rounded-xl border-zinc-800 border-[1px] flex items-center justify-center transition-all hover:bg-[#333] ${
                          deviceMode === "tablet" ? "bg-[#333]" : ""
                        }`}
                        title="Tablet View"
                      >
                        <FaTabletAlt />
                      </button>
                      <button
                        onClick={() => setDeviceMode("desktop")}
                        className={`w-[40px] h-[40px] rounded-xl border-zinc-800 border-[1px] flex items-center justify-center transition-all hover:bg-[#333] ${
                          deviceMode === "desktop" ? "bg-[#333]" : ""
                        }`}
                        title="Desktop View"
                      >
                        <FaDesktop />
                      </button>
                      <button
                        onClick={() => setisNewTabOpen(true)}
                        className="copy w-[40px] h-[40px] rounded-xl border-zinc-800 border-[1px] flex items-center justify-center transition-all hover:bg-[#333]"
                        title="Open in New Tab"
                      >
                        <ImNewTab />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="editor h-[calc(100%-120px)]">
                {tab === 1 ? (
                  <Editor
                    value={code}
                    onChange={(value) => setcode(value)}
                    height="100%"
                    theme="vs-dark"
                    language="html"
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-white flex items-center justify-center">
                    <iframe
                      srcDoc={code}
                      className="preview bg-white text-black transition-all duration-300"
                      style={{
                        width: getDeviceWidth(),
                        height: "100%",
                        border: deviceMode !== "desktop" ? "1px solid #ccc" : "none",
                      }}
                    ></iframe>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {showSaveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#141319] p-6 rounded-xl w-[400px]">
            <h3 className="text-xl font-semibold mb-4">Save Component</h3>
            <input
              type="text"
              value={componentName}
              onChange={(e) => setComponentName(e.target.value)}
              placeholder="Enter component name..."
              className="w-full p-3 bg-[#09090B] rounded-lg mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={saveComponent}
                className="flex-1 p-3 rounded-lg bg-gradient-to-r from-purple-400 to-purple-600 hover:opacity-80"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setShowSaveModal(false);
                  setComponentName("");
                }}
                className="flex-1 p-3 rounded-lg bg-[#09090B] hover:bg-[#1f1f1f]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {isNewTabOpen && (
        <div className="absolute inset-0 bg-white w-screen h-screen overflow-auto">
          <div className="text-black w-full h-[60px] flex items-center justify-between px-5 bg-gray-100">
            <p className='font-bold'>Preview</p>
            <button onClick={() => setisNewTabOpen(false)} className="w-10 h-10 rounded-xl border border-zinc-300 flex items-center justify-center hover:bg-gray-200">
              <IoCloseSharp />
            </button>
          </div>
          <iframe srcDoc={code} className="w-full h-[calc(100vh-60px)]"></iframe>
        </div>
      )}
    </div>
  );
};

export default Home;

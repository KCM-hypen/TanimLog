import farmPanel from "./assets/tanimlog-farm-panel.png";
import { useEffect, useState } from "react";
import { api } from "./api.js";
import "./App.css";

const isStaging = window.location.hostname.includes("-dev.");

export default function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [plots, setPlots] = useState([]);
  const [loadingPlots, setLoadingPlots] = useState(false);
  const [plotName, setPlotName] = useState("");
  const [plotLocation, setPlotLocation] = useState("");
  const [plotArea, setPlotArea] = useState("");
  const [savingPlot, setSavingPlot] = useState(false);
  const [editingPlotId, setEditingPlotId] = useState(null);
  const [editPlotName, setEditPlotName] = useState("");
  const [editPlotLocation, setEditPlotLocation] = useState("");
  const [editPlotArea, setEditPlotArea] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [cropCycles, setCropCycles] = useState([]);
  const [loadingCropCycles, setLoadingCropCycles] = useState(false);
  const [cropName, setCropName] = useState("");
  const [cropVariety, setCropVariety] = useState("");
  const [cropPlotId, setCropPlotId] = useState("");
  const [plantingDate, setPlantingDate] = useState("");
  const [cropStatus, setCropStatus] = useState("planned");
  const [savingCrop, setSavingCrop] = useState(false);
  const [editingCycleId, setEditingCycleId] = useState(null);
  const [editCropName, setEditCropName] = useState("");
  const [editCropVariety, setEditCropVariety] = useState("");
  const [editCropPlotId, setEditCropPlotId] = useState("");
  const [editPlantingDate, setEditPlantingDate] = useState("");
  const [editCropStatus, setEditCropStatus] = useState("planned");
  const [savingCycleEdit, setSavingCycleEdit] = useState(false);
  const [activities, setActivities] = useState([]);
  const [loadingActivities, setLoadingActivities] = useState(false);
  const [activityCycleId, setActivityCycleId] = useState("");
  const [activityType, setActivityType] = useState("other");
  const [activityDate, setActivityDate] = useState("");
  const [activityDescription, setActivityDescription] = useState("");
  const [savingActivity, setSavingActivity] = useState(false);
  const [harvests, setHarvests] = useState([]);
  const [loadingHarvests, setLoadingHarvests] = useState(false);
  const [harvestCycleId, setHarvestCycleId] = useState("");
  const [harvestDate, setHarvestDate] = useState("");
  const [harvestQuantity, setHarvestQuantity] = useState("");
  const [savingHarvest, setSavingHarvest] = useState(false);
  const [editingHarvestId, setEditingHarvestId] = useState(null);
  const [editHarvestDate, setEditHarvestDate] = useState("");
  const [editHarvestQuantity, setEditHarvestQuantity] = useState("");
  const [savingHarvestEdit, setSavingHarvestEdit] = useState(false);
  const totalPlotArea = plots.reduce(
    (total, plot) => total + Number(plot.area_hectares || 0),
    0,
  );

  const totalHarvested = harvests.reduce(
    (total, harvest) => total + Number(harvest.quantity_kg || 0),
    0,
  );
  async function loadPlots() {
    setLoadingPlots(true);
    setError("");

    try {
      const result = await api.get("farm_plots.php");
      setPlots(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingPlots(false);
    }
  }

  async function loadCropCycles() {
    setLoadingCropCycles(true);

    try {
      const result = await api.get("crop_cycles.php");
      setCropCycles(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingCropCycles(false);
    }
  }

  async function loadActivities() {
    setLoadingActivities(true);

    try {
      const result = await api.get("farm_activities.php");
      setActivities(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingActivities(false);
    }
  }

  async function loadHarvests() {
    setLoadingHarvests(true);

    try {
      const result = await api.get("harvests.php");
      setHarvests(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingHarvests(false);
    }
  }

  async function createCropCycle(e) {
    e.preventDefault();
    setError("");
    setSavingCrop(true);

    try {
      await api.post("crop_cycles.php", {
        plot_id: Number(cropPlotId),
        crop_name: cropName,
        variety: cropVariety,
        planting_date: plantingDate,
        status: cropStatus,
      });

      setCropName("");
      setCropVariety("");
      setCropPlotId("");
      setPlantingDate("");
      setCropStatus("planned");

      await loadCropCycles();
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingCrop(false);
    }
  }
  async function createActivity(e) {
    e.preventDefault();
    setError("");
    setSavingActivity(true);

    try {
      await api.post("farm_activities.php", {
        cycle_id: Number(activityCycleId),
        activity_type: activityType,
        activity_date: activityDate,
        description: activityDescription,
      });

      setActivityCycleId("");
      setActivityType("other");
      setActivityDate("");
      setActivityDescription("");

      await loadActivities();
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingActivity(false);
    }
  }
  async function createHarvest(e) {
    e.preventDefault();
    setError("");
    setSavingHarvest(true);

    try {
      await api.post("harvests.php", {
        cycle_id: Number(harvestCycleId),
        harvest_date: harvestDate,
        quantity_kg: Number(harvestQuantity),
      });

      setHarvestCycleId("");
      setHarvestDate("");
      setHarvestQuantity("");

      await loadHarvests();
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingHarvest(false);
    }
  }
  function startEditingHarvest(harvest) {
    setEditingHarvestId(harvest.harvest_id);
    setEditHarvestDate(harvest.harvest_date);
    setEditHarvestQuantity(String(harvest.quantity_kg));
  }

  function cancelEditingHarvest() {
    setEditingHarvestId(null);
    setEditHarvestDate("");
    setEditHarvestQuantity("");
  }

  async function saveHarvestEdit(e) {
    e.preventDefault();
    setError("");
    setSavingHarvestEdit(true);

    try {
      await api.put(`harvests.php?id=${editingHarvestId}`, {
        harvest_date: editHarvestDate,
        quantity_kg: Number(editHarvestQuantity),
      });

      cancelEditingHarvest();
      await loadHarvests();
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingHarvestEdit(false);
    }
  }
  async function deleteHarvest(harvest) {
    const confirmed = window.confirm(
      `Are you sure you want to delete this harvest record for "${harvest.crop_name}"?`,
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.del(`harvests.php?id=${harvest.harvest_id}`);
      await loadHarvests();
    } catch (e) {
      setError(e.message);
    }
  }
  function startEditingCycle(cycle) {
    setEditingCycleId(cycle.cycle_id);
    setEditCropName(cycle.crop_name);
    setEditCropVariety(cycle.variety || "");
    setEditPlantingDate(cycle.planting_date);
    setEditCropStatus(cycle.status);
  }

  function cancelEditingCycle() {
    setEditingCycleId(null);
    setEditCropName("");
    setEditCropVariety("");
    setEditPlantingDate("");
    setEditCropStatus("planned");
  }

  async function saveCycleEdit(e) {
    e.preventDefault();
    setError("");
    setSavingCycleEdit(true);

    try {
      await api.put(`crop_cycles.php?id=${editingCycleId}`, {
        crop_name: editCropName,
        variety: editCropVariety,
        planting_date: editPlantingDate,
        status: editCropStatus,
      });

      cancelEditingCycle();
      await loadCropCycles();
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingCycleEdit(false);
    }
  }
  async function deleteCropCycle(cycle) {
    const confirmed = window.confirm(
      `Are you sure you want to delete the crop cycle "${cycle.crop_name}"?`,
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.del(`crop_cycles.php?id=${cycle.cycle_id}`);
      await loadCropCycles();
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    async function checkSession() {
      try {
        const result = await api.get("auth.php");
        setUser(result.user);
        await loadPlots();
        await loadCropCycles();
        await loadActivities();
        await loadHarvests();
      } catch {
        // Not logged in yet; show the login form.
      } finally {
        setCheckingSession(false);
      }
    }

    checkSession();
  }, []);
  async function createPlot(e) {
    e.preventDefault();
    setError("");
    setSavingPlot(true);

    try {
      await api.post("farm_plots.php", {
        plot_name: plotName,
        location: plotLocation,
        area_hectares: Number(plotArea),
      });

      setPlotName("");
      setPlotLocation("");
      setPlotArea("");
      await loadPlots();
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingPlot(false);
    }
  }
  function startEditing(plot) {
    setEditingPlotId(plot.plot_id);
    setEditPlotName(plot.plot_name);
    setEditPlotLocation(plot.location);
    setEditPlotArea(String(plot.area_hectares));
  }
  function cancelEditing() {
    setEditingPlotId(null);
    setEditPlotName("");
    setEditPlotLocation("");
    setEditPlotArea("");
  }

  async function saveEdit(e) {
    e.preventDefault();
    setError("");
    setSavingEdit(true);

    try {
      await api.put(`farm_plots.php?id=${editingPlotId}`, {
        plot_name: editPlotName,
        location: editPlotLocation,
        area_hectares: Number(editPlotArea),
      });

      cancelEditing();
      await loadPlots();
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingEdit(false);
    }
  }

  async function deletePlot(plot) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${plot.plot_name}"?`,
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.del(`farm_plots.php?id=${plot.plot_id}`);
      await loadPlots();
    } catch (e) {
      setError(e.message);
    }
  }

  async function login(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await api.post("auth.php", { email, password });
      setUser(result.user);
      setPassword("");
      await loadPlots();
      await loadCropCycles();
      await loadActivities();
      await loadHarvests();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    setError("");

    try {
      await api.del("auth.php");
      setUser(null);
      setEmail("");
      setPassword("");
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <main className={`wrap ${user ? "app-page" : "login-page"}`}>
      {checkingSession ? (
        <p className="muted">Checking your session…</p>
      ) : (
        <>
          {isStaging && (
            <div className="staging">
              STAGING: this is your dev branch, not the released version
            </div>
          )}

          {!user && (
            <header className="brand-header">
              <div className="brand-lockup">
                <span className="brand-mark" aria-hidden="true">
                  <svg viewBox="0 0 64 64" role="img">
                    <path d="M8 42c8-8 16-8 24 0s16 8 24 0" />
                    <path d="M10 49c8-6 15-6 22 0s14 6 22 0" />
                    <path d="M32 38V22" />
                    <path d="M31 28C18 27 14 18 14 12c11 0 18 5 18 16" />
                    <path d="M33 25c1-11 9-16 18-16 0 11-6 18-18 19" />
                    <path
                      d="M32 15c-5-5-4-10 0-14 5 5 5 10 0 14Z"
                      className="brand-sun"
                    />
                  </svg>
                </span>
                <div>
                  <h1>TanimLog</h1>
                  <p>Farmer Planting and Harvest Log</p>
                </div>
              </div>
              <div className="brand-rule" aria-hidden="true">
                <span />
              </div>
            </header>
          )}

          {user ? (
            <div className="dashboard-layout">
              {/* LEFT SIDEBAR */}
              <aside className="dashboard-sidebar">
                <div className="sidebar-brand">
                  <span className="sidebar-brand-icon">🌱</span>
                  <div>
                    <h2>TanimLog</h2>
                    <p>Farm Management</p>
                  </div>
                </div>

                <p className="sidebar-label">MENU</p>

                <nav className="sidebar-nav">
                  <a href="#dashboard-overview">▦ Dashboard</a>
                  <a
                    href={
                      user.role === "farmer"
                        ? "#add-farm-plot-section"
                        : "#farm-plots-section"
                    }
                  >
                    ▤ Farm Plots
                  </a>
                  <a href="#crop-cycles-section">🌾 Crop Cycles</a>
                  <a href="#farm-activities-section">☘ Farm Activities</a>
                  <a href="#harvest-records-section">▧ Harvest Records</a>
                </nav>

                <div className="sidebar-bottom">
                  <div className="sidebar-user">
                    <div className="sidebar-avatar">
                      {user.full_name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <strong>{user.full_name}</strong>
                      <span>{user.role.replaceAll("_", " ")}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="sidebar-logout"
                    onClick={logout}
                  >
                    ↪ Log out
                  </button>
                </div>
              </aside>

              {/* RIGHT SIDE CONTENT */}
              <div className="dashboard-content">
                <section className="dashboard-page">
                  <h2>
                    {user.role === "farmer"
                      ? `Welcome, ${user.full_name}!`
                      : `Welcome back, ${user.full_name}!`}
                  </h2>

                  <p className="muted">
                    {user.role === "farmer"
                      ? "Manage your farm and keep track of your progress."
                      : "Agricultural Technician · Farm Monitoring"}
                  </p>
                  <section id="dashboard-overview">
                    <h3>Dashboard Summary</h3>
                    <div className="dashboard-summary">
                      <div>
                        <h4>Farm Plots</h4>
                        <p>{plots.length}</p>
                      </div>

                      <div>
                        <h4>Crop Cycles</h4>
                        <p>{cropCycles.length}</p>
                      </div>

                      <div>
                        <h4>Total Plot Area</h4>
                        <p>
                          {totalPlotArea.toLocaleString(undefined, {
                            maximumFractionDigits: 2,
                          })}{" "}
                          ha
                        </p>
                      </div>

                      <div>
                        <h4>Total Harvested</h4>
                        <p>
                          {totalHarvested.toLocaleString(undefined, {
                            maximumFractionDigits: 2,
                          })}{" "}
                          kg
                        </p>
                      </div>
                    </div>
                  </section>
                  {user.role !== "farmer" && (
                    <div className="technician-notice">
                      <span className="technician-notice-icon">👁️</span>
                      <div>
                        <strong>Technician Monitoring View</strong>
                        <p>
                          You can monitor farm plots, crop cycles, farm
                          activities, and harvest records from this dashboard.
                        </p>
                      </div>
                    </div>
                  )}

                  {user.role === "farmer" && (
                    <section id="add-farm-plot-section">
                      <h3>Add Farm Plot</h3>

                      <form className="activity-form" onSubmit={createPlot}>
                        <label htmlFor="plotName">Plot name</label>
                        <input
                          id="plotName"
                          value={plotName}
                          onChange={(e) => setPlotName(e.target.value)}
                          placeholder="Enter plot name"
                          required
                        />

                        <label htmlFor="plotLocation">Location</label>
                        <input
                          id="plotLocation"
                          value={plotLocation}
                          onChange={(e) => setPlotLocation(e.target.value)}
                          placeholder="Enter location"
                          required
                        />

                        <label htmlFor="plotArea">Area (hectares)</label>
                        <input
                          id="plotArea"
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={plotArea}
                          onChange={(e) => setPlotArea(e.target.value)}
                          placeholder="e.g. 1.50"
                          required
                        />

                        <button type="submit" disabled={savingPlot}>
                          {savingPlot ? "Saving plot…" : "Add Farm Plot"}
                        </button>
                      </form>
                    </section>
                  )}

                  <section
                    id="farm-plots-section"
                    className="farm-plots-section"
                  >
                    <h3>Farm plots</h3>

                    {loadingPlots ? (
                      <p className="muted">Loading farm plots…</p>
                    ) : plots.length === 0 ? (
                      <p className="muted">No farm plots found.</p>
                    ) : (
                      <ul>
                        {plots.map((plot) => (
                          <li key={plot.plot_id}>
                            {editingPlotId === plot.plot_id ? (
                              <form
                                className="activity-form"
                                onSubmit={saveEdit}
                              >
                                <label htmlFor={`editPlotName-${plot.plot_id}`}>
                                  Plot name
                                </label>
                                <input
                                  id={`editPlotName-${plot.plot_id}`}
                                  value={editPlotName}
                                  onChange={(e) =>
                                    setEditPlotName(e.target.value)
                                  }
                                  required
                                />

                                <label
                                  htmlFor={`editPlotLocation-${plot.plot_id}`}
                                >
                                  Location
                                </label>
                                <input
                                  id={`editPlotLocation-${plot.plot_id}`}
                                  value={editPlotLocation}
                                  onChange={(e) =>
                                    setEditPlotLocation(e.target.value)
                                  }
                                  required
                                />

                                <label htmlFor={`editPlotArea-${plot.plot_id}`}>
                                  Area (hectares)
                                </label>
                                <input
                                  id={`editPlotArea-${plot.plot_id}`}
                                  type="number"
                                  min="0.01"
                                  step="0.01"
                                  value={editPlotArea}
                                  onChange={(e) =>
                                    setEditPlotArea(e.target.value)
                                  }
                                  required
                                />

                                <button type="submit" disabled={savingEdit}>
                                  {savingEdit ? "Saving changes…" : "Save"}
                                </button>

                                <button
                                  type="button"
                                  onClick={cancelEditing}
                                  disabled={savingEdit}
                                >
                                  Cancel
                                </button>
                              </form>
                            ) : (
                              <>
                                <strong>{plot.plot_name}</strong>
                                <p className="muted">
                                  Farmer ID: {plot.farmer_id}
                                </p>
                                <p className="muted">
                                  {plot.location} · {plot.area_hectares}{" "}
                                  hectares
                                </p>

                                {user.role === "farmer" && (
                                  <button
                                    type="button"
                                    onClick={() => startEditing(plot)}
                                  >
                                    Edit
                                  </button>
                                )}

                                {user.role === "farmer" && (
                                  <button
                                    type="button"
                                    onClick={() => deletePlot(plot)}
                                  >
                                    Delete
                                  </button>
                                )}
                              </>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section id="crop-cycles-section">
                    <h3>Crop Cycles</h3>
                    <p className="muted">
                      Manage your crop planting schedules and monitor their
                      progress.
                    </p>

                    {user.role === "farmer" && (
                      <>
                        <h3>Add Crop Cycle</h3>

                        <form
                          className="activity-form"
                          onSubmit={createCropCycle}
                        >
                          <label htmlFor="cropPlotId">Farm plot</label>
                          <select
                            id="cropPlotId"
                            value={cropPlotId}
                            onChange={(e) => setCropPlotId(e.target.value)}
                            required
                          >
                            <option value="">Select a farm plot</option>
                            {plots.map((plot) => (
                              <option key={plot.plot_id} value={plot.plot_id}>
                                {plot.plot_name}
                              </option>
                            ))}
                          </select>

                          <label htmlFor="cropName">Crop name</label>
                          <input
                            id="cropName"
                            value={cropName}
                            onChange={(e) => setCropName(e.target.value)}
                            placeholder="e.g. Rice"
                            maxLength="100"
                            required
                          />

                          <label htmlFor="cropVariety">
                            Variety (optional)
                          </label>
                          <input
                            id="cropVariety"
                            value={cropVariety}
                            onChange={(e) => setCropVariety(e.target.value)}
                            placeholder="e.g. Jasmine"
                            maxLength="100"
                          />

                          <label htmlFor="plantingDate">Planting date</label>
                          <input
                            id="plantingDate"
                            type="date"
                            value={plantingDate}
                            onChange={(e) => setPlantingDate(e.target.value)}
                            required
                          />

                          <label htmlFor="cropStatus">Status</label>
                          <select
                            id="cropStatus"
                            value={cropStatus}
                            onChange={(e) => setCropStatus(e.target.value)}
                          >
                            <option value="planned">Planned</option>
                            <option value="growing">Growing</option>
                            <option value="harvested">Harvested</option>
                          </select>

                          <button
                            type="submit"
                            disabled={savingCrop || plots.length === 0}
                          >
                            {savingCrop
                              ? "Saving crop cycle…"
                              : "Add Crop Cycle"}
                          </button>
                        </form>
                      </>
                    )}

                    {loadingCropCycles ? (
                      <p className="muted">Loading crop cycles…</p>
                    ) : cropCycles.length === 0 ? (
                      <p className="muted">No crop cycles found.</p>
                    ) : (
                      <ul>
                        {cropCycles.map((cycle) => (
                          <li key={cycle.cycle_id}>
                            {editingCycleId === cycle.cycle_id ? (
                              <form
                                className="activity-form"
                                onSubmit={saveCycleEdit}
                              >
                                <label
                                  htmlFor={`editCropName-${cycle.cycle_id}`}
                                >
                                  Crop name
                                </label>
                                <input
                                  id={`editCropName-${cycle.cycle_id}`}
                                  value={editCropName}
                                  onChange={(e) =>
                                    setEditCropName(e.target.value)
                                  }
                                  maxLength="100"
                                  required
                                />

                                <label
                                  htmlFor={`editCropVariety-${cycle.cycle_id}`}
                                >
                                  Variety (optional)
                                </label>
                                <input
                                  id={`editCropVariety-${cycle.cycle_id}`}
                                  value={editCropVariety}
                                  onChange={(e) =>
                                    setEditCropVariety(e.target.value)
                                  }
                                  maxLength="100"
                                />

                                <label
                                  htmlFor={`editPlantingDate-${cycle.cycle_id}`}
                                >
                                  Planting date
                                </label>
                                <input
                                  id={`editPlantingDate-${cycle.cycle_id}`}
                                  type="date"
                                  value={editPlantingDate}
                                  onChange={(e) =>
                                    setEditPlantingDate(e.target.value)
                                  }
                                  required
                                />

                                <label
                                  htmlFor={`editCropStatus-${cycle.cycle_id}`}
                                >
                                  Status
                                </label>
                                <select
                                  id={`editCropStatus-${cycle.cycle_id}`}
                                  value={editCropStatus}
                                  onChange={(e) =>
                                    setEditCropStatus(e.target.value)
                                  }
                                >
                                  <option value="planned">Planned</option>
                                  <option value="growing">Growing</option>
                                  <option value="harvested">Harvested</option>
                                </select>

                                <button
                                  type="submit"
                                  disabled={savingCycleEdit}
                                >
                                  {savingCycleEdit ? "Saving…" : "Save"}
                                </button>

                                <button
                                  type="button"
                                  onClick={cancelEditingCycle}
                                  disabled={savingCycleEdit}
                                >
                                  Cancel
                                </button>
                              </form>
                            ) : (
                              <>
                                <strong>{cycle.crop_name}</strong>
                                <p className="muted">
                                  Plot: {cycle.plot_name} · {cycle.location}
                                </p>
                                <p className="muted">
                                  Variety: {cycle.variety || "Not specified"}
                                </p>
                                <p className="muted">
                                  Planting date: {cycle.planting_date}
                                </p>
                                <p className="muted">Status: {cycle.status}</p>

                                {user.role === "farmer" && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => startEditingCycle(cycle)}
                                    >
                                      Edit
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => deleteCropCycle(cycle)}
                                    >
                                      Delete
                                    </button>
                                  </>
                                )}
                              </>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section id="farm-activities-section">
                    <h3>Farm Activities</h3>
                    <p className="muted">
                      Record and monitor activities performed on your crop
                      cycles.
                    </p>

                    {user.role === "farmer" && (
                      <>
                        <h3>Record Farm Activity</h3>

                        <form
                          className="activity-form"
                          onSubmit={createActivity}
                        >
                          <label htmlFor="activityCycleId">Crop cycle</label>
                          <select
                            id="activityCycleId"
                            value={activityCycleId}
                            onChange={(e) => setActivityCycleId(e.target.value)}
                            required
                          >
                            <option value="">Select a crop cycle</option>
                            {cropCycles.map((cycle) => (
                              <option
                                key={cycle.cycle_id}
                                value={cycle.cycle_id}
                              >
                                {cycle.crop_name} — {cycle.plot_name}
                              </option>
                            ))}
                          </select>

                          <label htmlFor="activityType">Activity type</label>
                          <select
                            id="activityType"
                            value={activityType}
                            onChange={(e) => setActivityType(e.target.value)}
                            required
                          >
                            <option value="planting">Planting</option>
                            <option value="fertilizer">Fertilizer</option>
                            <option value="irrigation">Irrigation</option>
                            <option value="pesticide">Pesticide</option>
                            <option value="other">Other</option>
                          </select>

                          <label htmlFor="activityDate">Activity date</label>
                          <input
                            id="activityDate"
                            type="date"
                            value={activityDate}
                            onChange={(e) => setActivityDate(e.target.value)}
                            required
                          />

                          <label htmlFor="activityDescription">
                            Description (optional)
                          </label>
                          <textarea
                            id="activityDescription"
                            value={activityDescription}
                            onChange={(e) =>
                              setActivityDescription(e.target.value)
                            }
                            maxLength="1000"
                            placeholder="Describe the farm activity"
                          />

                          <button
                            type="submit"
                            disabled={savingActivity || cropCycles.length === 0}
                          >
                            {savingActivity
                              ? "Saving activity…"
                              : "Record Activity"}
                          </button>
                        </form>
                      </>
                    )}

                    <h3>Activity Records</h3>

                    {loadingActivities ? (
                      <p className="muted">Loading farm activities…</p>
                    ) : activities.length === 0 ? (
                      <p className="muted">No farm activities found.</p>
                    ) : (
                      <ul>
                        {activities.map((activity) => (
                          <li key={activity.activity_id}>
                            <span
                              className={`activity-type activity-${activity.activity_type
                                .toLowerCase()
                                .replaceAll(" ", "-")}`}
                            >
                              {activity.activity_type}
                            </span>
                            <p className="muted">
                              Crop: {activity.crop_name} · Plot:{" "}
                              {activity.plot_name}
                            </p>
                            <p className="muted">
                              Date: {activity.activity_date}
                            </p>
                            <p>{activity.description || "No description"}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section id="harvest-records-section">
                    <h3>Harvest Records</h3>

                    {user.role === "farmer" && (
                      <form className="activity-form" onSubmit={createHarvest}>
                        <h4>Record Harvest</h4>

                        <label>
                          Crop Cycle
                          <select
                            value={harvestCycleId}
                            onChange={(e) => setHarvestCycleId(e.target.value)}
                            required
                          >
                            <option value="">Select crop cycle</option>
                            {cropCycles.map((cycle) => (
                              <option
                                key={cycle.cycle_id}
                                value={cycle.cycle_id}
                              >
                                {cycle.crop_name} - {cycle.plot_name}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label>
                          Harvest Date
                          <input
                            type="date"
                            value={harvestDate}
                            onChange={(e) => setHarvestDate(e.target.value)}
                            required
                          />
                        </label>

                        <label>
                          Quantity (kg)
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={harvestQuantity}
                            onChange={(e) => setHarvestQuantity(e.target.value)}
                            required
                          />
                        </label>

                        <button
                          type="submit"
                          disabled={savingHarvest || cropCycles.length === 0}
                        >
                          {savingHarvest ? "Saving harvest…" : "Save Harvest"}
                        </button>
                      </form>
                    )}

                    {loadingHarvests ? (
                      <p className="muted">Loading harvest records…</p>
                    ) : harvests.length === 0 ? (
                      <p className="muted">No harvest records found.</p>
                    ) : (
                      <ul>
                        {harvests.map((harvest) => (
                          <li key={harvest.harvest_id}>
                            {editingHarvestId === harvest.harvest_id ? (
                              <form
                                className="activity-form"
                                onSubmit={saveHarvestEdit}
                              >
                                <label
                                  htmlFor={`editHarvestDate-${harvest.harvest_id}`}
                                >
                                  Harvest date
                                </label>
                                <input
                                  id={`editHarvestDate-${harvest.harvest_id}`}
                                  type="date"
                                  value={editHarvestDate}
                                  onChange={(e) =>
                                    setEditHarvestDate(e.target.value)
                                  }
                                  required
                                />

                                <label
                                  htmlFor={`editHarvestQuantity-${harvest.harvest_id}`}
                                >
                                  Quantity harvested (kg)
                                </label>
                                <input
                                  id={`editHarvestQuantity-${harvest.harvest_id}`}
                                  type="number"
                                  min="0.01"
                                  step="0.01"
                                  value={editHarvestQuantity}
                                  onChange={(e) =>
                                    setEditHarvestQuantity(e.target.value)
                                  }
                                  required
                                />

                                <button
                                  type="submit"
                                  disabled={savingHarvestEdit}
                                >
                                  {savingHarvestEdit
                                    ? "Saving…"
                                    : "Save changes"}
                                </button>

                                <button
                                  type="button"
                                  onClick={cancelEditingHarvest}
                                  disabled={savingHarvestEdit}
                                >
                                  Cancel
                                </button>
                              </form>
                            ) : (
                              <>
                                <strong>{harvest.crop_name}</strong>
                                <p className="muted">
                                  Plot: {harvest.plot_name}
                                </p>
                                <p className="muted">
                                  Harvest date: {harvest.harvest_date}
                                </p>
                                <div className="harvest-quantity">
                                  <span>Harvested Quantity</span>
                                  <strong>
                                    {Number(harvest.quantity_kg).toLocaleString(
                                      undefined,
                                      {
                                        maximumFractionDigits: 2,
                                      },
                                    )}{" "}
                                    kg
                                  </strong>
                                </div>
                                <p className="muted">
                                  Total harvested: {harvest.total_harvested_kg}{" "}
                                  kg
                                </p>
                                <p className="muted">
                                  Yield per hectare:{" "}
                                  {Number(
                                    harvest.yield_per_hectare,
                                  ).toLocaleString(undefined, {
                                    maximumFractionDigits: 2,
                                  })}{" "}
                                  kg/ha
                                </p>

                                {user.role === "farmer" && (
                                  <button
                                    type="button"
                                    onClick={() => startEditingHarvest(harvest)}
                                  >
                                    Edit
                                  </button>
                                )}
                                {user.role === "farmer" && (
                                  <button
                                    type="button"
                                    onClick={() => deleteHarvest(harvest)}
                                  >
                                    Delete
                                  </button>
                                )}
                              </>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </section>
              </div>
            </div>
          ) : (
            <section className="login-card">
              <div
                className="login-visual"
                style={{
                  backgroundImage: `linear-gradient(180deg, rgb(246 251 244 / 20%), rgb(9 50 25 / 4%)), url(${farmPanel})`,
                }}
                aria-label="Farmer working in a green rice field"
              >
                <div className="visual-bottom">
                  <span>PLANT</span>
                  <i /> <span>GROW</span>
                  <i /> <span>HARVEST</span>
                </div>
              </div>

              <div className="login-panel">
                <div className="login-heading">
                  <span className="login-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <rect x="5" y="10" width="14" height="11" rx="2" />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                      <path d="M12 14v3" />
                    </svg>
                  </span>
                  <div>
                    <h2>Log in</h2>
                    <p>Access your TanimLog account</p>
                  </div>
                </div>

                <form className="login-form" onSubmit={login}>
                  <label htmlFor="email">
                    <span className="field-icon" aria-hidden="true">
                      ✉
                    </span>
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    autoComplete="username"
                    required
                  />

                  <label htmlFor="password">
                    <span className="field-icon" aria-hidden="true">
                      ▣
                    </span>
                    Password
                  </label>
                  <div className="password-field">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                    />
                    <button
                      className="password-toggle"
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  <button
                    className="login-submit"
                    type="submit"
                    disabled={loading}
                  >
                    <span aria-hidden="true">↪</span>
                    {loading ? "Logging in…" : "Log in"}
                  </button>
                </form>

                <div className="demo-accounts">
                  <h3>
                    <span aria-hidden="true">♧</span> Demo accounts
                  </h3>
                  <p>
                    <span className="demo-symbol" aria-hidden="true">
                      ◆
                    </span>
                    <strong>Farmer:</strong> juan@example.com / password
                  </p>
                  <p>
                    <span className="demo-symbol" aria-hidden="true">
                      ⚒
                    </span>
                    <strong>Agricultural Technician:</strong>{" "}
                    technician@example.com / password
                  </p>
                </div>
              </div>
            </section>
          )}

          {error && <p className="error">{error}</p>}
          {!user && (
            <footer className="login-footer">
              <span />
              TANIMLOG <b>•</b> RECORD <b>•</b> MONITOR <b>•</b> HARVEST
              <span />
            </footer>
          )}
        </>
      )}
    </main>
  );
}

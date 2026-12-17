
import { useEffect, useState } from "react";

import {
    Avatar,
    Box,
    Card,
    CardContent,
    CssBaseline,
    IconButton,
    Typography,
    Grid,
    Paper,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from "@mui/material";

import {
    People,
    MedicalServices,
    CalendarMonth,
    Medication,
    MoreVert,
    TrendingUp,
    EventAvailable,
    PersonAdd,
} from "@mui/icons-material";
import { Link } from "react-router";
import Sidebar from "../componets/Sidebar";
import Header from "../componets/Header";
import { apiRequest } from "../services/api";

function Dashboard() {
    const [appointments, setAppointments] = useState([]);
    const [counts, setCounts] = useState({ patients: 0, doctors: 0 });
    const [loadError, setLoadError] = useState("");

    useEffect(() => {
        Promise.all([
            apiRequest("/api/appointment"),
            apiRequest("/api/patients"),
            apiRequest("/api/doctors"),
        ]).then(([appointmentResult, patientResult, doctorResult]) => {
            const patients = patientResult.patients || [];
            const doctors = doctorResult.doctors || [];
            setCounts({ patients: patients.length, doctors: doctors.length });
            setAppointments((appointmentResult.appointments || []).map((item) => {
                const patientId = item.patientId?.toString?.() || item.patientId;
                const doctorId = item.doctorId?.toString?.() || item.doctorId;
                const patient = patients.find((person) => (person._id?.toString?.() || person._id) === patientId);
                const doctor = doctors.find((person) => (person._id?.toString?.() || person._id) === doctorId);
                return {
                    patient: [patient?.firstName, patient?.lastName].filter(Boolean).join(" ") || "—",
                    doctor: [doctor?.firstName, doctor?.lastName].filter(Boolean).join(" ") || "—",
                    time: item.time || "—",
                    type: item.type || "—",
                    status: item.status || "Pending",
                };
            }));
        }).catch((error) => setLoadError(error.message));
    }, []);


    return (
        <Box sx={{ display: "flex", bgcolor: "#f8fafc", minHeight: "100vh" }}>
            <CssBaseline />

            {/* Navbar */}
            <Header />

            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: {
                        xs: 2,
                        md: 4,
                    },
                    mt: 6,
                    overflow: "hidden",
                }}
            >
                {/* Welcome */}
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h4" fontWeight={700}>
                        Good Morning, Admin 👋
                    </Typography>

                    <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                        Here's what's happening in your clinic today.
                    </Typography>
                </Box>

                {/* Statistics */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                        <StatCard
                            title="Total Patients"
                            value={counts.patients.toLocaleString()}
                            change="Current total"
                            icon={<People />}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                        <StatCard
                            title="Total Doctors"
                            value={counts.doctors.toLocaleString()}
                            change="Current total"
                            icon={<MedicalServices />}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                        <StatCard
                            title="Appointments"
                            value={appointments.length.toLocaleString()}
                            change="Current total"
                            icon={<CalendarMonth />}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                        <StatCard
                            title="Revenue"
                            value="—"
                            change="Not tracked"
                            icon={<TrendingUp />}
                        />
                    </Grid>
                </Grid>

                {/* Charts + Quick Actions */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid size={{ xs: 12, lg: 8 }}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                borderRadius: 3,
                                border: "1px solid #e5e7eb",
                            }}
                        >
                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    mb: 3,
                                }}
                            >
                                <Box>
                                    <Typography variant="h6" fontWeight={700}>
                                        Patient Overview
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Patient visits during this week
                                    </Typography>
                                </Box>

                                <IconButton>
                                    <MoreVert />
                                </IconButton>
                            </Box>

                            {/* Simple Chart */}
                            <Box
                                sx={{
                                    height: 260,
                                    display: "flex",
                                    alignItems: "end",
                                    gap: {
                                        xs: 1,
                                        sm: 2,
                                    },
                                    px: 2,
                                }}
                            >
                                {[55, 75, 48, 90, 68, 82, 60].map(
                                    (height, index) => (
                                        <Box
                                            key={index}
                                            sx={{
                                                flex: 1,
                                                height: `${height}%`,
                                                bgcolor: "#2563eb",
                                                borderRadius: "8px 8px 0 0",
                                                minWidth: 20,
                                                opacity: 0.9,
                                                transition: "0.3s",

                                                "&:hover": {
                                                    opacity: 1,
                                                    transform: "translateY(-5px)",
                                                },
                                            }}
                                        />
                                    )
                                )}
                            </Box>

                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "space-around",
                                    mt: 1,
                                }}
                            >
                                {[
                                    "Mon",
                                    "Tue",
                                    "Wed",
                                    "Thu",
                                    "Fri",
                                    "Sat",
                                    "Sun",
                                ].map((day) => (
                                    <Typography
                                        key={day}
                                        variant="caption"
                                        color="text.secondary"
                                    >
                                        {day}
                                    </Typography>
                                ))}
                            </Box>
                        </Paper>
                    </Grid>

                    <Grid size={{ xs: 12, lg: 4 }}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                borderRadius: 3,
                                border: "1px solid #e5e7eb",
                                height: "100%",
                            }}
                        >
                            <Typography variant="h6" fontWeight={700}>
                                Quick Actions
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ mb: 3 }}
                            >
                                Frequently used actions
                            </Typography>

                            <QuickAction
                                icon={<PersonAdd />}
                                title="Add Patient"
                                route='/addPatient'
                            />

                            <QuickAction
                                icon={<EventAvailable />}
                                title="Book Appointment"
                                route='/appointment'
                            />

                            <QuickAction
                                icon={<MedicalServices />}
                                title="Add Doctor"
                                route='/addDoctor'
                            />

                            <QuickAction
                                icon={<Medication />}
                                title="Create Prescription"
                                route='/prescription'
                            />
                        </Paper>
                    </Grid>
                </Grid>

                {loadError && <Typography color="error" sx={{ mb: 2 }}>{loadError}</Typography>}
                {/* Appointments */}
                <Paper
                    elevation={0}
                    sx={{
                        borderRadius: 3,
                        border: "1px solid #e5e7eb",
                        overflow: "hidden",
                    }}
                >
                    <Box
                        sx={{
                            p: 3,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >
                        <Box>
                            <Typography variant="h6" fontWeight={700}>
                                Today's Appointments
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                Upcoming patient appointments
                            </Typography>
                        </Box>

                        <Typography
                            sx={{
                                color: "#2563eb",
                                cursor: "pointer",
                                fontWeight: 600,
                            }}
                        >
                            View All
                        </Typography>
                    </Box>

                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow sx={{ bgcolor: "#f8fafc" }}>
                                    <TableCell>
                                        <b>Patient</b>
                                    </TableCell>

                                    <TableCell>
                                        <b>Doctor</b>
                                    </TableCell>

                                    <TableCell>
                                        <b>Time</b>
                                    </TableCell>

                                    <TableCell>
                                        <b>Type</b>
                                    </TableCell>

                                    <TableCell>
                                        <b>Status</b>
                                    </TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {appointments.map((appointment) => (
                                    <TableRow key={appointment.patient}>
                                        <TableCell>
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 1.5,
                                                }}
                                            >
                                                <Avatar
                                                    sx={{
                                                        width: 34,
                                                        height: 34,
                                                        bgcolor: "#dbeafe",
                                                        color: "#2563eb",
                                                        fontSize: 14,
                                                    }}
                                                >
                                                    {appointment.patient.charAt(0)}
                                                </Avatar>

                                                {appointment.patient}
                                            </Box>
                                        </TableCell>

                                        <TableCell>{appointment.doctor}</TableCell>

                                        <TableCell>{appointment.time}</TableCell>

                                        <TableCell>{appointment.type}</TableCell>

                                        <TableCell>
                                            <Chip
                                                label={appointment.status}
                                                size="small"
                                                color={
                                                    appointment.status === "Confirmed"
                                                        ? "success"
                                                        : appointment.status === "Pending"
                                                            ? "warning"
                                                            : "error"
                                                }
                                                variant="outlined"
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            </Box>
        </Box>
    );
}

/* Statistic Card */
function StatCard({ title, value, change, icon }) {
    return (
        <Card
            elevation={0}
            sx={{
                borderRadius: 3,
                border: "1px solid #e5e7eb",
            }}
        >
            <CardContent>
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 2,
                    }}
                >
                    <Typography color="text.secondary">
                        {title}
                    </Typography>

                    <Box
                        sx={{
                            width: 42,
                            height: 42,
                            borderRadius: 2,
                            bgcolor: "#eff6ff",
                            color: "#2563eb",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        {icon}
                    </Box>
                </Box>

                <Typography variant="h4" fontWeight={700}>
                    {value}
                </Typography>

                <Typography
                    variant="body2"
                    sx={{
                        color: "#16a34a",
                        mt: 1,
                        fontWeight: 600,
                    }}
                >
                    {change} from last month
                </Typography>
            </CardContent>
        </Card>
    );
}

/* Quick Action */
function QuickAction({ icon, title, route }) {
    return (
        <Link style={{ textDecoration: 'none',color:'black' }} to={route}>
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    p: 1.5,
                    mb: 1.5,
                    borderRadius: 2,
                    cursor: "pointer",
                    transition: "0.2s",

                    "&:hover": {
                        bgcolor: "#f1f5f9",
                    },
                }}
            >
                <Box
                    sx={{
                        width: 42,
                        height: 42,
                        borderRadius: 2,
                        bgcolor: "#eff6ff",
                        color: "#2563eb",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    {icon}
                </Box>

                <Typography fontWeight={600}>{title}</Typography>
            </Box>
        </Link>

    );
}

export default Dashboard;

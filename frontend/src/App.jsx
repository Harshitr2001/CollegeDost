import { Box, Flex } from '@chakra-ui/react';
import { lazy, Suspense } from 'react';
import { Toaster } from 'react-hot-toast';
import { Route, Routes } from 'react-router';
import { Footer } from './components/Footer.jsx';
import { Header } from './components/Header.jsx';
import { Loader } from './components/Loader.jsx';
import {
  GuestOnly,
  RequireAdmin,
  RequireAuth,
} from './components/RouteGuards.jsx';
import { ForgotPassword } from './pages/ForgotPassword.jsx';
import { Login } from './pages/Login.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { ResetPassword } from './pages/ResetPassword.jsx';
import { Signup } from './pages/Signup.jsx';
import { VerifyEmail } from './pages/VerifyEmail.jsx';

// Visitors only need the pages above. The rest, with the editor, loads after login.
const lazyPage = (load, name) =>
  lazy(async () => ({ default: (await load())[name] }));

const Feed = lazyPage(() => import('./pages/Feed.jsx'), 'Feed');
const Resources = lazyPage(() => import('./pages/Resources.jsx'), 'Resources');
const Search = lazyPage(() => import('./pages/Search.jsx'), 'Search');
const MyProfile = lazyPage(() => import('./pages/Profile.jsx'), 'MyProfile');
const UserProfile = lazyPage(
  () => import('./pages/Profile.jsx'),
  'UserProfile'
);
const Admin = lazyPage(() => import('./pages/admin/Admin.jsx'), 'Admin');

export const App = () => (
  <Flex direction="column" minH="100vh">
    <Header />
    <Box as="main" pb="10">
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route element={<GuestOnly />}>
            <Route path="/" element={<Signup />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgetPassword" element={<ForgotPassword />} />
            <Route path="/resetPassword/:token" element={<ResetPassword />} />
            <Route path="/verify" element={<VerifyEmail />} />
          </Route>

          <Route element={<RequireAuth />}>
            <Route path="/home" element={<Feed feed="all" />} />
            <Route path="/hashtag/:hashtag" element={<Feed feed="all" />} />
            <Route path="/college" element={<Feed feed="college" />} />
            <Route
              path="/college/hashtag/:hashtag"
              element={<Feed feed="college" />}
            />
            <Route path="/resources" element={<Resources />} />
            <Route path="/search" element={<Search />} />
            <Route path="/profile" element={<MyProfile />} />
            <Route path="/user/:id" element={<UserProfile />} />
            <Route element={<RequireAdmin />}>
              <Route path="/admin" element={<Admin />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Box>
    <Footer />
    <Toaster toastOptions={{ style: { maxWidth: '420px' } }} />
  </Flex>
);

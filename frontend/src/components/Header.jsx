import {
  Box,
  Button,
  Container,
  Flex,
  HStack,
  IconButton,
  Image,
  Input,
} from '@chakra-ui/react';
import { useState } from 'react';
import { RiCloseLine, RiMenuLine, RiSearchLine } from 'react-icons/ri';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useNavigate } from 'react-router';
import logo from '../assets/logo.png';
import { logout, selectUser } from '../store/sessionSlice.js';
import { Avatar } from './People.jsx';

const NavItem = ({ to, children }) => (
  <NavLink to={to}>
    {({ isActive }) => (
      <Box
        px="3"
        py="2"
        rounded="md"
        fontWeight="medium"
        fontSize="sm"
        bg={isActive ? 'whiteAlpha.300' : undefined}
        _hover={{ bg: 'whiteAlpha.200' }}
      >
        {children}
      </Box>
    )}
  </NavLink>
);

const SearchForm = () => {
  const navigate = useNavigate();

  const handleSubmit = event => {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get('query').trim();
    if (query) navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <Box as="form" role="search" onSubmit={handleSubmit} flex="1" maxW="md">
      <HStack gap="2">
        <Input
          name="query"
          type="search"
          size="sm"
          rounded="full"
          bg="whiteAlpha.900"
          color="ink"
          placeholder="Search notes or people"
          aria-label="Search notes or people"
        />
        <IconButton
          type="submit"
          size="sm"
          rounded="full"
          bg="lime"
          color="ink"
          aria-label="Search"
        >
          <RiSearchLine />
        </IconButton>
      </HStack>
    </Box>
  );
};

const MemberMenu = ({ user }) => {
  const dispatch = useDispatch();

  return (
    <>
      <NavItem to="/home">Home</NavItem>
      <NavItem to="/college">College</NavItem>
      <NavItem to="/resources">Resources</NavItem>
      {user.isAdmin && <NavItem to="/admin">Admin</NavItem>}
      <SearchForm />
      <HStack gap="2" ml={{ lg: 'auto' }}>
        <NavItem to="/profile">
          <HStack gap="2">
            <Avatar user={user} size="7" />
            Profile
          </HStack>
        </NavItem>
        <Button
          size="sm"
          variant="outline"
          color="white"
          borderColor="whiteAlpha.600"
          _hover={{ bg: 'whiteAlpha.200' }}
          onClick={() => dispatch(logout())}
        >
          Logout
        </Button>
      </HStack>
    </>
  );
};

export const Header = () => {
  const user = useSelector(selectUser);
  const [isOpen, setIsOpen] = useState(false);
  const closeMenu = () => setIsOpen(false);

  return (
    <Box as="header" bg="navy" color="white">
      <Container maxW="7xl" py="2">
        <Flex align="center" wrap={{ base: 'wrap', lg: 'nowrap' }} gap="4">
          <Link to="/" aria-label="College Dost home" onClick={closeMenu}>
            <Image src={logo} alt="" boxSize="14" bg="white" rounded="lg" />
          </Link>
          <IconButton
            display={{ lg: 'none' }}
            ml="auto"
            variant="ghost"
            color="white"
            _hover={{ bg: 'whiteAlpha.200' }}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <RiCloseLine /> : <RiMenuLine />}
          </IconButton>
          <Flex
            as="nav"
            aria-label="Main"
            display={{ base: isOpen ? 'flex' : 'none', lg: 'flex' }}
            direction={{ base: 'column', lg: 'row' }}
            align={{ base: 'stretch', lg: 'center' }}
            gap={{ base: '2', lg: '1' }}
            w="full"
            pb={{ base: '3', lg: '0' }}
            onClick={event => event.target.closest('a, button') && closeMenu()}
          >
            {user ? (
              <MemberMenu user={user} />
            ) : (
              <HStack ml={{ lg: 'auto' }}>
                <NavItem to="/login">Login</NavItem>
                <NavItem to="/signup">Sign up</NavItem>
              </HStack>
            )}
          </Flex>
        </Flex>
      </Container>
    </Box>
  );
};

import { useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useVoice } from '../contexts/VoiceContext';
import { VoiceAction, VoiceCommand } from '../types/voice.types';
import { FrontendRoutes } from '@/constants';

interface VoiceNavigationConfig {
  enableVoiceNavigation?: boolean;
  confirmNavigation?: boolean;
  restrictedRoutes?: string[];
  customRouteMap?: Record<string, string>;
}

interface NavigationCommand {
  route: string;
  name: string;
  aliases: string[];
  requiresAuth?: boolean;
  description: string;
}

export const useVoiceNavigation = (config: VoiceNavigationConfig = {}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, speakFeedback } = useVoice();

  const {
    enableVoiceNavigation = true,
    confirmNavigation = false,
    restrictedRoutes = [],
    customRouteMap = {},
  } = config;

  // Default navigation commands
  const defaultNavigationCommands: NavigationCommand[] = [
    {
      route: FrontendRoutes.HOME,
      name: 'Home',
      aliases: ['home', 'homepage', 'main page', 'start'],
      description: 'Navigate to the home page',
    },
    {
      route: FrontendRoutes.HOME,
      name: 'Dashboard',
      aliases: ['dashboard', 'dash', 'main dashboard'],
      requiresAuth: true,
      description: 'Navigate to the dashboard',
    },
    {
      route: '/profile',
      name: 'Profile',
      aliases: ['profile', 'my profile', 'user profile', 'account'],
      requiresAuth: true,
      description: 'Navigate to your profile page',
    },
    {
      route: '/settings',
      name: 'Settings',
      aliases: ['settings', 'preferences', 'configuration', 'options'],
      requiresAuth: true,
      description: 'Navigate to settings page',
    },
    {
      route: FrontendRoutes.PRODUCTLIST,
      name: 'Products',
      aliases: ['products', 'shop', 'store', 'catalog', 'items'],
      description: 'Navigate to products page',
    },
    {
      route: '/cart',
      name: 'Cart',
      aliases: ['cart', 'shopping cart', 'basket'],
      description: 'Navigate to shopping cart',
    },
    {
      route: '/checkout',
      name: 'Checkout',
      aliases: ['checkout', 'payment', 'pay'],
      requiresAuth: true,
      description: 'Navigate to checkout page',
    },
    {
      route: '/orders',
      name: 'Orders',
      aliases: ['orders', 'my orders', 'order history'],
      requiresAuth: true,
      description: 'Navigate to orders page',
    },
    {
      route: '/login',
      name: 'Login',
      aliases: ['login', 'sign in', 'log in'],
      description: 'Navigate to login page',
    },
    {
      route: '/register',
      name: 'Register',
      aliases: ['register', 'sign up', 'create account'],
      description: 'Navigate to registration page',
    },
    {
      route: '/help',
      name: 'Help',
      aliases: ['help', 'support', 'assistance', 'faq'],
      description: 'Navigate to help page',
    },
    {
      route: '/contact',
      name: 'Contact',
      aliases: ['contact', 'contact us', 'get in touch'],
      description: 'Navigate to contact page',
    },
  ];

  // Merge custom routes with defaults
  const navigationCommands: NavigationCommand[] = [
    ...defaultNavigationCommands,
    ...Object.entries(customRouteMap).map(([route, name]) => ({
      route,
      name,
      aliases: [name.toLowerCase()],
      description: `Navigate to ${name}`,
    })),
  ];

  // Find route by voice command
  const findRouteByCommand = useCallback(
    (command: string): NavigationCommand | null => {
      const normalizedCommand = command.toLowerCase().trim();

      // Remove common navigation prefixes
      const cleanCommand = normalizedCommand
        .replace(/^(go to|navigate to|open|show me|take me to)\s+/i, '')
        .trim();

      // Find exact match first
      for (const navCommand of navigationCommands) {
        if (navCommand.aliases.some((alias) => alias === cleanCommand)) {
          return navCommand;
        }
      }

      // Find partial match
      for (const navCommand of navigationCommands) {
        if (
          navCommand.aliases.some(
            (alias) =>
              cleanCommand.includes(alias) || alias.includes(cleanCommand)
          )
        ) {
          return navCommand;
        }
      }

      return null;
    },
    [navigationCommands]
  );

  // Check if route is restricted
  const isRouteRestricted = useCallback(
    (route: string): boolean => {
      return restrictedRoutes.includes(route);
    },
    [restrictedRoutes]
  );

  // Check if user is authenticated (you'll need to implement this based on your auth system)
  const isAuthenticated = useCallback((): boolean => {
    // This should integrate with your existing authentication system
    // For now, we'll check if there's a user in the voice security context
    return !!state.lastCommand?.userId;
  }, [state.lastCommand?.userId]);

  // Navigate to route with voice feedback
  const navigateWithVoice = useCallback(
    async (route: string, routeName: string, requiresAuth: boolean = false) => {
      try {
        //no auth TODO:::

        // Check authentication if required
        // if (requiresAuth && !isAuthenticated()) {
        //   speakFeedback('Please log in first to access this page');
        //   navigate('/login');
        //   return;
        // }

        // Check if route is restricted
        if (isRouteRestricted(route)) {
          speakFeedback('Access to this page is restricted');
          return;
        }

        // Confirm navigation if required
        if (confirmNavigation) {
          const confirmed = window.confirm(`Navigate to ${routeName}?`);
          if (!confirmed) {
            speakFeedback('Navigation cancelled');
            return;
          }
        }

        // Navigate
        navigate(route);
        speakFeedback(`Navigating to ${routeName}`);
      } catch (error) {
        console.error('Navigation error:', error);
        speakFeedback('Sorry, there was an error navigating to that page');
      }
    },
    [
      navigate,
      speakFeedback,
      confirmNavigation,
      isAuthenticated,
      isRouteRestricted,
    ]
  );

  // Handle voice navigation commands
  const handleVoiceNavigation = useCallback(
    (command: VoiceCommand) => {
      if (
        !enableVoiceNavigation ||
        command.intent.action !== VoiceAction.NAVIGATE
      ) {
        return;
      }

      const navigationCommand = findRouteByCommand(command.command);

      if (navigationCommand) {
        navigateWithVoice(
          navigationCommand.route,
          navigationCommand.name,
          navigationCommand.requiresAuth
        );
      } else {
        speakFeedback(
          'Sorry, I couldn\'t find that page. Try saying "help" for available pages.'
        );
      }
    },
    [
      enableVoiceNavigation,
      findRouteByCommand,
      navigateWithVoice,
      speakFeedback,
    ]
  );

  // Listen for voice commands
  useEffect(() => {
    if (state.lastCommand) {
      handleVoiceNavigation(state.lastCommand);
    }
  }, [state.lastCommand, handleVoiceNavigation]);

  // Get current page name for voice feedback
  const getCurrentPageName = useCallback((): string => {
    const currentCommand = navigationCommands.find(
      (cmd) => cmd.route === location.pathname
    );
    return currentCommand?.name || 'Unknown page';
  }, [location.pathname, navigationCommands]);

  // Voice command to announce current page
  const announceCurrentPage = useCallback(() => {
    const pageName = getCurrentPageName();
    speakFeedback(`You are currently on the ${pageName}`);
  }, [getCurrentPageName, speakFeedback]);

  // Get available navigation commands for help
  const getAvailableCommands = useCallback((): string[] => {
    return navigationCommands
      .filter((cmd) => !cmd?.requiresAuth || isAuthenticated())
      .filter((cmd) => !isRouteRestricted(cmd.route))
      .map((cmd) => `"Go to ${cmd.name}"`);
  }, [navigationCommands, isAuthenticated, isRouteRestricted]);

  // Voice help for navigation
  const announceNavigationHelp = useCallback(() => {
    const commands = getAvailableCommands();
    const helpText = `Available navigation commands: ${commands.slice(0, 5).join(', ')}${
      commands.length > 5 ? `, and ${commands.length - 5} more` : ''
    }`;
    speakFeedback(helpText);
  }, [getAvailableCommands, speakFeedback]);

  // Go back command
  const goBack = useCallback(() => {
    if (window.history.length > 1) {
      navigate(-1);
      speakFeedback('Going back to the previous page');
    } else {
      speakFeedback('No previous page to go back to');
    }
  }, [navigate, speakFeedback]);

  // Go forward command
  const goForward = useCallback(() => {
    navigate(1);
    speakFeedback('Going forward');
  }, [navigate, speakFeedback]);

  // Refresh page command
  const refreshPage = useCallback(() => {
    window.location.reload();
    speakFeedback('Refreshing the page');
  }, [speakFeedback]);

  return {
    // Navigation functions
    navigateWithVoice,
    goBack,
    goForward,
    refreshPage,

    // Information functions
    announceCurrentPage,
    announceNavigationHelp,
    getCurrentPageName,
    getAvailableCommands,

    // Utility functions
    findRouteByCommand,
    isRouteRestricted,
    isAuthenticated,

    // Configuration
    navigationCommands,
    enableVoiceNavigation,
  };
};

// Custom hook for voice breadcrumbs
export const useVoiceBreadcrumbs = () => {
  const location = useLocation();
  const { speakFeedback } = useVoice();

  const announceBreadcrumbs = useCallback(() => {
    const pathSegments = location.pathname.split('/').filter(Boolean);

    if (pathSegments.length === 0) {
      speakFeedback('You are on the home page');
      return;
    }

    const breadcrumbs = pathSegments
      .map((segment) => segment.replace(/-/g, ' '))
      .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
      .join(', then ');

    speakFeedback(`Your current location: ${breadcrumbs}`);
  }, [location.pathname, speakFeedback]);

  return { announceBreadcrumbs };
};

// Custom hook for voice page actions
export const useVoicePageActions = () => {
  const { speakFeedback } = useVoice();

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    speakFeedback('Scrolling to top of page');
  }, [speakFeedback]);

  const scrollToBottom = useCallback(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    speakFeedback('Scrolling to bottom of page');
  }, [speakFeedback]);

  const scrollUp = useCallback(() => {
    window.scrollBy({ top: -300, behavior: 'smooth' });
    speakFeedback('Scrolling up');
  }, [speakFeedback]);

  const scrollDown = useCallback(() => {
    window.scrollBy({ top: 300, behavior: 'smooth' });
    speakFeedback('Scrolling down');
  }, [speakFeedback]);

  return {
    scrollToTop,
    scrollToBottom,
    scrollUp,
    scrollDown,
  };
};

export default useVoiceNavigation;

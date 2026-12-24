import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/config/site';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: ['/'],
                disallow: [
                    '/api/',
                    '/sign-in',
                    '/sign-up',
                    '/onboarding',
                    '/tools/',
                    '/queue',
                    '/discover',
                    '/workspace',
                    '/settings/',
                    '/referrals',
                    '/advertise',
                    '/submit',
                    '/ask',
                    '/compare',
                    '/pain-points',
                    '/dashboard',
                    '/stack',
                    '/feed',
                    '/analytics',
                    '/admin',
                ],
            },
        ],
        sitemap: `${SITE_URL}/sitemap.xml`,
    };
}

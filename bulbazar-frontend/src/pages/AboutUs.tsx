import React from 'react';
import { useLanguage } from '../contexts/language.context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Clock, Users, Target, Lightbulb, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const AboutUs = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      {/* Hero Section */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              {t('aboutUs.title')}
            </h1>
                      <p className="text-xl md:text-lg text-gray-600 max-w-4xl mx-auto leading-relaxed">
              {t('aboutUs.subtitle')}
            </p>
          </div>

          {/* Mission Statement Card */}
          <Card className="max-w-4xl mx-auto shadow-xl border-0 bg-gradient-to-r from-purple-600 to-blue-600 text-white">
            <CardContent className="p-12 text-center">
              <Target className="h-16 w-16 mx-auto mb-6 text-white/90" />
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                {t('aboutUs.missionTitle')}
              </h2>
                          <p className="text-2xl md:text-3xl font-light italic leading-relaxed text-white/95">
                {t('aboutUs.missionStatement')}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Company Info Section */}
          <section className="py-16 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Company Details */}
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-8">
                {t('aboutUs.companyTitle')}
              </h2>
              
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <MapPin className="h-6 w-6 text-purple-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {t('aboutUs.locationTitle')}
                    </h3>
                    <p className="text-gray-600">
                      {t('aboutUs.location')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <Users className="h-6 w-6 text-purple-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {t('aboutUs.focusTitle')}
                    </h3>
                    <p className="text-gray-600">
                      {t('aboutUs.focus')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <Zap className="h-6 w-6 text-purple-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {t('aboutUs.visionTitle')}
                    </h3>
                    <p className="text-gray-600">
                      {t('aboutUs.vision')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Element */}
            <div className="relative">
              <div className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl p-8 h-96 flex items-center justify-center">
                <div className="text-center">
                  <Lightbulb className="h-24 w-24 text-purple-600 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {t('aboutUs.innovationTitle')}
                  </h3>
                  <p className="text-gray-600">
                    {t('aboutUs.innovationDescription')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              {t('aboutUs.valuesTitle')}
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {t('aboutUs.valuesSubtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center p-8 border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-0">
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Lightbulb className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  {t('aboutUs.value1Title')}
                </h3>
                <p className="text-gray-600">
                  {t('aboutUs.value1Description')}
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-8 border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-0">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Zap className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  {t('aboutUs.value2Title')}
                </h3>
                <p className="text-gray-600">
                  {t('aboutUs.value2Description')}
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-8 border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-0">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Clock className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  {t('aboutUs.value3Title')}
                </h3>
                <p className="text-gray-600">
                  {t('aboutUs.value3Description')}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
          <section className="py-16 px-4 bg-gradient-to-r from-purple-600 to-blue-600">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            {t('aboutUs.ctaTitle')}
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            {t('aboutUs.ctaDescription')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-white text-purple-600 hover:bg-gray-100">
              <Link to="/contact">
                {t('aboutUs.contactUs')}
              </Link>
            </Button>
                      <Button asChild variant="outline" size="lg" className="border-white text-primary hover:bg-gray-100">
              <Link to="/">
                {t('aboutUs.learnMore')}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;

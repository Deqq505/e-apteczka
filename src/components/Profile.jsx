import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const Profile = ({ session }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const getProfile = async () => {
      try {
        const { data, error } = await supabase
          .from('uzytkownicy')
          .select('imie, nazwisko, email, data_zalozenia')
          .eq('id_uzytkownika', session.user.id)
          .single();

        if (error) throw error;
        if (data) setProfile(data);
      } catch (error) {
        console.error('Błąd pobierania profilu:', error.message);
      } finally {
        setLoading(false);
      }
    };

    if (session?.user?.id) getProfile();
  }, [session]);

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const { error } = await supabase.rpc('delete_own_account');
      if (error) throw error;
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Błąd usuwania konta:', error.message);
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  if (loading) {
    return <div className="text-center py-10 text-slate-500">Ładowanie profilu...</div>;
  }

  if (!profile) {
    return <div className="text-center py-10 text-slate-500">Nie udało się załadować danych.</div>;
  }

  return (
    <>
    <div className="max-w-2xl mx-auto mt-8 bg-white p-8 rounded-2xl shadow-sm border border-slate-100 custom-fade">
      <h2 className="text-2xl font-bold text-slate-900 mb-6">Twój profil</h2>
      
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Imię</span>
            <span className="text-slate-900 font-medium">{profile.imie || 'Brak danych'}</span>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Nazwisko</span>
            <span className="text-slate-900 font-medium">{profile.nazwisko || 'Brak danych'}</span>
          </div>
        </div>
        
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
          <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Adres e-mail</span>
          <span className="text-slate-900 font-medium">{profile.email}</span>
        </div>
        
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
          <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Konto założone dnia</span>
          <span className="text-slate-900 font-medium">
            {profile.data_zalozenia ? new Date(profile.data_zalozenia).toLocaleDateString('pl-PL') : 'Brak danych'}
          </span>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full px-4 py-3 bg-red-50 text-red-600 text-sm font-bold rounded-xl hover:bg-red-100 transition-colors"
          >
            Usuń konto
          </button>
        </div>
      </div>
    </div>

    {showDeleteConfirm && (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 custom-fade" onClick={() => !isDeleting && setShowDeleteConfirm(false)}>
        <div className="bg-white p-6 rounded-2xl shadow-xl max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Usunąć konto?</h3>
          <p className="text-slate-500 text-sm mb-6">
            Usunięcie konta trwale usunie wszystkie Twoje dane, szafki, leki, uprawnienia oraz historię aktywności. Tej operacji nie można cofnąć.
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(false)}
              disabled={isDeleting}
              className="flex-1 px-4 py-3 border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              Anuluj
            </button>
            <button
              type="button"
              onClick={handleDeleteAccount}
              disabled={isDeleting}
              className="flex-1 px-4 py-3 bg-red-600 text-white font-medium rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {isDeleting ? 'Usuwanie...' : 'Tak, usuń'}
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
};

export default Profile;
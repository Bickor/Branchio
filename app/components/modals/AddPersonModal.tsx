import React, { useState } from 'react';
import type { Person, Relationship, ModalTab, PersonFormData, RelFormData } from '@/app/types';
import { EMPTY_PERSON_FORM, EMPTY_REL_FORM } from '@/app/constants';
import { getPersonRelationships } from '@/app/utils/treeHelpers';
import PersonModal from './PersonModal';
import PersonDetailsForm from './PersonDetailsForm';
import RelationshipForm from './RelationshipForm';
import RelationshipList from './RelationshipList';
import { Save, ChevronRight } from 'lucide-react';

interface AddPersonModalProps {
  people: Person[];
  relationships: Relationship[];
  onAddPerson: (form: PersonFormData) => Promise<string | null>;
  onAddRelationship: (personAId: string, form: RelFormData) => Promise<boolean>;
  onDeleteRelationship: (relId: string) => Promise<void>;
  onClose: () => void;
}

export default function AddPersonModal({
  people,
  relationships,
  onAddPerson,
  onAddRelationship,
  onDeleteRelationship,
  onClose,
}: AddPersonModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('details');
  const [form, setForm] = useState<PersonFormData>(EMPTY_PERSON_FORM);
  const [newPersonId, setNewPersonId] = useState<string | null>(null);
  const [relForm, setRelForm] = useState<RelFormData>(EMPTY_REL_FORM);

  const handleAddSubmit = async () => {
    const id = await onAddPerson(form);
    if (id) {
      setNewPersonId(id);
      setActiveTab('relationships');
      setRelForm(EMPTY_REL_FORM);
    }
  };

  const handleAddRelSubmit = async () => {
    if (!newPersonId) return;

    // When inverse, the selected person is the actor (personA) and the new person is the target (personB)
    const personAId = relForm.inverse ? relForm.personBId : newPersonId;
    const adjustedForm: RelFormData = relForm.inverse
      ? { ...relForm, personBId: newPersonId, inverse: false }
      : relForm;

    const success = await onAddRelationship(personAId, adjustedForm);
    if (success) {
      setRelForm(EMPTY_REL_FORM);
    }
  };

  const newPersonRels = newPersonId
    ? getPersonRelationships(newPersonId, relationships)
    : [];

  const otherPeople = newPersonId
    ? people.filter(p => p.id !== newPersonId)
    : people;

  return (
    <PersonModal
      title="Add New Person"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onClose={onClose}
      relTabDisabled={!newPersonId}
      relCount={newPersonRels.length}
    >
      {/* Details tab */}
      {activeTab === 'details' && (
        <div className="space-y-4">
          <PersonDetailsForm form={form} onChange={setForm} />

          <div className="flex gap-3 pt-1">
            {!newPersonId ? (
              <>
                <button
                  onClick={handleAddSubmit}
                  disabled={!form.name.trim()}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Save size={18} /> Add &amp; continue
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition"
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <div className="flex-1 flex items-center gap-2 text-sm text-green-600 dark:text-green-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />{' '}
                  Saved
                </div>
                <button
                  onClick={() => setActiveTab('relationships')}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                >
                  Add relationships <ChevronRight size={16} />
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition text-sm"
                >
                  Done
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Relationships tab */}
      {activeTab === 'relationships' && newPersonId && (
        <div className="space-y-4">
          <RelationshipList
            relationships={newPersonRels}
            perspectivePersonId={newPersonId}
            people={people}
            onDelete={onDeleteRelationship}
          />

          <RelationshipForm
            form={relForm}
            onChange={setRelForm}
            onSubmit={handleAddRelSubmit}
            availablePeople={otherPeople}
          />

          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition text-sm"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </PersonModal>
  );
}

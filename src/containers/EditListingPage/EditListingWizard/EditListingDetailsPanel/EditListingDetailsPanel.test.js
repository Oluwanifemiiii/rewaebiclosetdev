import React from 'react';
import '@testing-library/jest-dom';

import { types as sdkTypes } from '../../../../util/sdkLoader';
import { createOwnListing, fakeIntl } from '../../../../util/testData';
import { renderWithProviders as render, testingLibrary } from '../../../../util/testHelpers';

import EditListingDetailsPanel from './EditListingDetailsPanel';

const { LatLng } = sdkTypes;
const { screen, userEvent, waitFor } = testingLibrary;
const noop = () => null;

const listingType = 'sell-bicycles';
const transactionProcessAlias = 'default-purchase/release-1';
const unitType = 'item';
const typeInfo = { listingType, transactionProcessAlias, unitType };

const HINT = 'EditListingDetailsForm.locationLookupFailed';

const mockGoogle = fetchAutocompleteSuggestions => {
  window.google = {
    maps: {
      places: {
        AutocompleteSessionToken: function() {},
        AutocompleteSuggestion: { fetchAutocompleteSuggestions },
      },
    },
  };
  global.google = window.google;
};

const renderPanel = (attributes, onSubmit) =>
  render(
    <EditListingDetailsPanel
      listing={createOwnListing('listing', {
        title: 'My dress',
        description: 'Lorem ipsum',
        geolocation: null,
        ...attributes,
        publicData: { ...typeInfo, ...attributes.publicData },
      })}
      config={{
        currency: 'USD',
        listing: {
          listingTypes: [
            {
              ...typeInfo,
              transactionType: {
                process: 'default-purchase',
                alias: transactionProcessAlias,
                unitType,
              },
            },
          ],
          listingFields: [],
        },
        categoryConfiguration: { key: 'categoryLevel', categories: [] },
      }}
      intl={fakeIntl}
      updatePageTitle={noop}
      disabled={false}
      ready={false}
      onSubmit={onSubmit}
      onListingTypeChange={noop}
      submitButtonText="Save"
      panelUpdated={false}
      updateInProgress={false}
      errors={{}}
    />
  );

describe('EditListingDetailsPanel location fallback', () => {
  afterEach(() => {
    delete window.google;
  });

  it('accepts typed text and clears old coordinates when suggestions fail', async () => {
    mockGoogle(() => Promise.reject(new Error('403')));
    const onSubmit = jest.fn();
    renderPanel(
      {
        geolocation: new LatLng(6.5, 3.3),
        publicData: { location: { address: 'Ikeja, Lagos', state: 'Lagos', country: 'Nigeria' } },
      },
      onSubmit
    );
    const input = await screen.findByTestId('location-search');
    await userEvent.clear(input);
    await userEvent.type(input, 'Ibadan, Oyo');
    expect(await screen.findByText(HINT)).toBeInTheDocument();

    const save = screen.getByRole('button', { name: 'Save' });
    await waitFor(() => expect(save).toBeEnabled());
    await userEvent.click(save);
    const values = onSubmit.mock.calls[0][0];
    expect(values.geolocation).toBeNull();
    expect(values.publicData.dressLocation).toEqual('Ibadan, Oyo');
    expect(values.publicData.location).toEqual({
      address: 'Ibadan, Oyo',
      city: null,
      state: null,
      country: null,
    });
  });

  it('accepts typed text when the Google script has not loaded', async () => {
    renderPanel({}, noop);
    await userEvent.type(await screen.findByTestId('location-search'), 'Lagos');
    expect(await screen.findByText(HINT)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled());
  });

  it('still requires a suggestion when the service works', async () => {
    const fetchSuggestions = jest.fn(() => Promise.resolve({ suggestions: [] }));
    mockGoogle(fetchSuggestions);
    renderPanel({}, noop);
    await userEvent.type(await screen.findByTestId('location-search'), 'asdfgh');
    await waitFor(() =>
      expect(fetchSuggestions).toHaveBeenLastCalledWith(
        expect.objectContaining({ input: 'asdfgh' })
      )
    );
    expect(screen.queryByText(HINT)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('keeps a listing saved with typed text editable', async () => {
    renderPanel({ publicData: { location: { address: 'Ibadan, Oyo' } } }, noop);
    expect(await screen.findByTestId('location-search')).toHaveValue('Ibadan, Oyo');
    expect(screen.queryByText(HINT)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
  });

  it('keeps the coordinates of an untouched location', async () => {
    const onSubmit = jest.fn();
    const geolocation = new LatLng(6.5, 3.3);
    renderPanel(
      { geolocation, publicData: { location: { address: 'Ikeja', state: 'Lagos' } } },
      onSubmit
    );
    await screen.findByTestId('location-search');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSubmit.mock.calls[0][0].geolocation).toEqual(geolocation);
    expect(onSubmit.mock.calls[0][0].publicData.location.state).toEqual('Lagos');
  });
});

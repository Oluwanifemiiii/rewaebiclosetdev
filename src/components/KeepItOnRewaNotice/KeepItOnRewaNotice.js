import React from 'react';
import classNames from 'classnames';

import { FormattedMessage } from '../../util/reactIntl';

import css from './KeepItOnRewaNotice.module.css';

/**
 * Reminder that transactions must stay on Rewa (no off-platform payments).
 * Shown on the negotiation screens: request a quote, make an offer, and the
 * negotiation transaction page above the message box.
 *
 * @component
 * @param {Object} props
 * @param {string} [props.className] - Custom class that extends the default class for the root element
 * @param {string} [props.rootClassName] - Custom class that overrides the default class for the root element
 * @returns {JSX.Element}
 */
const KeepItOnRewaNotice = props => {
  const { className, rootClassName } = props;
  const classes = classNames(rootClassName || css.root, className);

  return (
    <aside className={classes} role="note" aria-labelledby="keep-it-on-rewa-title">
      <h3 id="keep-it-on-rewa-title" className={css.title}>
        <FormattedMessage id="KeepItOnRewaNotice.title" />
      </h3>
      <p className={css.text}>
        <FormattedMessage id="KeepItOnRewaNotice.safety" />
      </p>
      <p className={css.text}>
        <FormattedMessage id="KeepItOnRewaNotice.commission" />
      </p>
      <p className={css.warning}>
        <strong>
          <FormattedMessage id="KeepItOnRewaNotice.warningLabel" />
        </strong>{' '}
        <FormattedMessage id="KeepItOnRewaNotice.warning" />
      </p>
      <p className={css.closing}>
        <FormattedMessage id="KeepItOnRewaNotice.closing" />
      </p>
    </aside>
  );
};

export default KeepItOnRewaNotice;
